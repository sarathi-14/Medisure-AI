"""
Phases 5 & 6: ML Model Training, Hyperparameter Tuning, Evaluation,
Explainability, and Serialization for MediSure AI.

Trains and compares 6 classification algorithms independently for:
1. Heart Disease (UCI Cleveland)
2. Diabetes (Pima Indians)
3. Breast Cancer (UCI WDBC)

Ensures zero data leakage:
- Stratified train/test split (80/20) before any fitting
- Imputation, encoding, and scaling inside Scikit-learn Pipelines
- Stratified 5-fold Cross-Validation with GridSearchCV
"""

import json
import warnings
from datetime import datetime, timezone
from pathlib import Path

import joblib
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
import shap

from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import GridSearchCV, StratifiedKFold, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.svm import SVC
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

warnings.filterwarnings("ignore", category=UserWarning)
warnings.filterwarnings("ignore", category=FutureWarning)

RANDOM_STATE = 42
PROJECT_ROOT = Path(__file__).resolve().parents[2]
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
MODELS_DIR = PROJECT_ROOT / "backend" / "models"
METRICS_DIR = PROJECT_ROOT / "outputs" / "model_metrics"
VIZ_DIR = PROJECT_ROOT / "outputs" / "visualizations"


DATASET_CONFIGS = {
    "heart": {
        "display_name": "Heart Disease",
        "file": "heart_processed.csv",
        "target_col": "target",
        "positive_label": "Heart Disease Present",
        "negative_label": "No Heart Disease",
        "numeric_cols": ["age", "trestbps", "chol", "thalach", "oldpeak"],
        "categorical_cols": ["sex", "cp", "fbs", "restecg", "exang", "slope", "ca", "thal"],
    },
    "diabetes": {
        "display_name": "Diabetes",
        "file": "diabetes_processed.csv",
        "target_col": "Outcome",
        "positive_label": "Diabetes Likely",
        "negative_label": "No Diabetes Likely",
        "numeric_cols": [
            "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
            "Insulin", "BMI", "DiabetesPedigreeFunction", "Age"
        ],
        "categorical_cols": [],
    },
    "breast_cancer": {
        "display_name": "Breast Cancer",
        "file": "breast_cancer_processed.csv",
        "target_col": "diagnosis",
        "positive_label": "Malignant",
        "negative_label": "Benign",
        "numeric_cols": None,  # inferred as all non-target columns
        "categorical_cols": [],
    },
}


def build_preprocessor(numeric_cols: list[str], categorical_cols: list[str]) -> ColumnTransformer:
    transformers = []
    if numeric_cols:
        num_pipe = Pipeline([
            ("imputer", SimpleImputer(strategy="median")),
            ("scaler", StandardScaler()),
        ])
        transformers.append(("num", num_pipe, numeric_cols))
    if categorical_cols:
        cat_pipe = Pipeline([
            ("imputer", SimpleImputer(strategy="most_frequent")),
            ("encoder", OneHotEncoder(handle_unknown="ignore", sparse_output=False)),
        ])
        transformers.append(("cat", cat_pipe, categorical_cols))
    return ColumnTransformer(transformers=transformers, remainder="drop")


def get_model_specs():
    return {
        "Logistic Regression": (
            LogisticRegression(max_iter=2000, random_state=RANDOM_STATE),
            {"classifier__C": [0.05, 0.1, 1.0, 10.0], "classifier__class_weight": [None, "balanced"]},
        ),
        "Support Vector Machine": (
            SVC(probability=True, random_state=RANDOM_STATE),
            {"classifier__C": [0.5, 1.0, 5.0], "classifier__kernel": ["rbf", "linear"], "classifier__class_weight": [None, "balanced"]},
        ),
        "Decision Tree": (
            DecisionTreeClassifier(random_state=RANDOM_STATE),
            {"classifier__max_depth": [3, 5, 7, None], "classifier__min_samples_split": [2, 5, 10]},
        ),
        "Random Forest": (
            RandomForestClassifier(random_state=RANDOM_STATE, n_jobs=2),
            {"classifier__n_estimators": [100, 200], "classifier__max_depth": [5, 8, None], "classifier__min_samples_split": [2, 5]},
        ),
        "XGBoost": (
            XGBClassifier(eval_metric="logloss", random_state=RANDOM_STATE, n_jobs=2),
            {"classifier__n_estimators": [100, 200], "classifier__max_depth": [3, 5], "classifier__learning_rate": [0.05, 0.1]},
        ),
        "Gradient Boosting": (
            GradientBoostingClassifier(random_state=RANDOM_STATE),
            {"classifier__n_estimators": [100, 150], "classifier__max_depth": [3, 4], "classifier__learning_rate": [0.05, 0.1]},
        ),
    }


def extract_feature_importance(best_pipeline: Pipeline, X_test: pd.DataFrame, y_test: pd.Series, feature_names: list[str]) -> list[dict]:
    """Extract global feature importance mapped back to original input features."""
    clf = best_pipeline.named_steps["classifier"]
    prep = best_pipeline.named_steps["preprocessor"]
    transformed_names = list(prep.get_feature_names_out())

    if hasattr(clf, "feature_importances_"):
        raw_imp = clf.feature_importances_
    elif hasattr(clf, "coef_"):
        raw_imp = np.abs(clf.coef_[0])
    else:
        perm = permutation_importance(best_pipeline, X_test, y_test, n_repeats=10, random_state=RANDOM_STATE, n_jobs=2)
        # permutation_importance on pipeline returns importance per original feature
        items = [
            {"feature": col, "importance": round(float(max(0.0, imp)), 5)}
            for col, imp in zip(feature_names, perm.importances_mean)
        ]
        total = sum(x["importance"] for x in items) or 1.0
        for x in items:
            x["importance"] = round(x["importance"] / total, 4)
        return sorted(items, key=lambda x: x["importance"], reverse=True)

    # Aggregate transformed OHE/scaled feature importances back to original column names
    agg = {col: 0.0 for col in feature_names}
    for t_name, val in zip(transformed_names, raw_imp):
        clean = t_name.split("__", 1)[-1]
        matched = None
        for col in sorted(feature_names, key=len, reverse=True):
            if clean == col or clean.startswith(f"{col}_"):
                matched = col
                break
        if matched:
            agg[matched] += float(val)

    total = sum(agg.values()) or 1.0
    items = [{"feature": k, "importance": round(v / total, 4)} for k, v in agg.items()]
    return sorted(items, key=lambda x: x["importance"], reverse=True)


def save_evaluation_plots(disease_key: str, display_name: str, results: list[dict], best_name: str, curves: dict):
    out_dir = VIZ_DIR / disease_key
    out_dir.mkdir(parents=True, exist_ok=True)

    # 1. Model Comparison Bar Chart
    df_res = pd.DataFrame(results)
    metrics_to_plot = ["accuracy", "precision", "recall", "f1_score", "roc_auc"]
    df_melt = df_res.melt(id_vars=["model"], value_vars=metrics_to_plot, var_name="Metric", value_name="Score")
    fig, ax = plt.subplots(figsize=(11, 5.5))
    sns.barplot(data=df_melt, x="model", y="Score", hue="Metric", ax=ax, palette="Blues_d")
    ax.set_title(f"{display_name} - Model Performance Comparison")
    ax.set_ylim(0, 1.08)
    ax.set_xlabel("")
    plt.xticks(rotation=20, ha="right")
    plt.legend(loc="lower right", ncol=5, fontsize=8)
    plt.tight_layout()
    plt.savefig(out_dir / "model_comparison.png", dpi=150)
    plt.close(fig)

    # 2. ROC Curves
    fig, ax = plt.subplots(figsize=(7, 5.5))
    for model_name, c in curves.items():
        auc_val = next(r["roc_auc"] for r in results if r["model"] == model_name)
        lw = 2.6 if model_name == best_name else 1.4
        ax.plot(c["fpr"], c["tpr"], linewidth=lw, label=f"{model_name} (AUC = {auc_val:.3f})")
    ax.plot([0, 1], [0, 1], "k--", alpha=0.5, label="Random Baseline")
    ax.set_xlabel("False Positive Rate")
    ax.set_ylabel("True Positive Rate (Recall)")
    ax.set_title(f"{display_name} - ROC Curves")
    ax.legend(loc="lower right", fontsize=8)
    plt.tight_layout()
    plt.savefig(out_dir / "roc_curves.png", dpi=150)
    plt.close(fig)

    # 3. Precision-Recall Curves
    fig, ax = plt.subplots(figsize=(7, 5.5))
    for model_name, c in curves.items():
        lw = 2.6 if model_name == best_name else 1.4
        ax.plot(c["pr_recall"], c["pr_precision"], linewidth=lw, label=model_name)
    ax.set_xlabel("Recall")
    ax.set_ylabel("Precision")
    ax.set_title(f"{display_name} - Precision-Recall Curves")
    ax.legend(loc="lower left", fontsize=8)
    plt.tight_layout()
    plt.savefig(out_dir / "pr_curves.png", dpi=150)
    plt.close(fig)

    # 4. Best Model Confusion Matrix
    best_res = next(r for r in results if r["model"] == best_name)
    cm = np.array(best_res["confusion_matrix"])
    fig, ax = plt.subplots(figsize=(5.5, 4.5))
    sns.heatmap(cm, annot=True, fmt="d", cmap="Blues", cbar=False, ax=ax,
                xticklabels=["Predicted Negative", "Predicted Positive"],
                yticklabels=["Actual Negative", "Actual Positive"])
    ax.set_title(f"{display_name} - Confusion Matrix ({best_name})")
    plt.tight_layout()
    plt.savefig(out_dir / "best_confusion_matrix.png", dpi=150)
    plt.close(fig)


def save_feature_importance_plot(disease_key: str, display_name: str, best_name: str, importances: list[dict]):
    out_dir = VIZ_DIR / disease_key
    top = importances[:12][::-1]
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.barh([x["feature"] for x in top], [x["importance"] for x in top], color="#0284c7")
    ax.set_xlabel("Normalized Importance")
    ax.set_title(f"{display_name} - Top Feature Importances ({best_name})")
    plt.tight_layout()
    plt.savefig(out_dir / "feature_importance.png", dpi=150)
    plt.close(fig)


def compute_shap_background_summary(best_pipeline: Pipeline, X_train: pd.DataFrame, feature_names: list[str]) -> dict:
    """Compute SHAP global summary using a compact background sample for fast runtime explanations."""
    prep = best_pipeline.named_steps["preprocessor"]
    clf = best_pipeline.named_steps["classifier"]
    X_train_t = prep.transform(X_train)
    transformed_names = list(prep.get_feature_names_out())

    bg_size = min(50, len(X_train_t))
    bg = shap.sample(X_train_t, bg_size, random_state=RANDOM_STATE)

    mean_abs_shap = None
    try:
        if isinstance(clf, (RandomForestClassifier, GradientBoostingClassifier, DecisionTreeClassifier, XGBClassifier)):
            explainer = shap.TreeExplainer(clf)
            sv = explainer.shap_values(bg)
            if isinstance(sv, list):
                sv = sv[1]
            elif getattr(sv, "ndim", 2) == 3:
                sv = sv[:, :, 1]
            mean_abs_shap = np.abs(sv).mean(axis=0)
        elif isinstance(clf, LogisticRegression):
            explainer = shap.LinearExplainer(clf, bg)
            sv = explainer.shap_values(bg)
            mean_abs_shap = np.abs(sv).mean(axis=0)
    except Exception:
        mean_abs_shap = None

    if mean_abs_shap is None:
        return {"method": "model_importance", "available": False}

    agg = {col: 0.0 for col in feature_names}
    for t_name, val in zip(transformed_names, mean_abs_shap):
        clean = t_name.split("__", 1)[-1]
        for col in sorted(feature_names, key=len, reverse=True):
            if clean == col or clean.startswith(f"{col}_"):
                agg[col] += float(val)
                break

    total = sum(agg.values()) or 1.0
    ranked = sorted(
        [{"feature": k, "mean_abs_shap": round(v / total, 4)} for k, v in agg.items()],
        key=lambda x: x["mean_abs_shap"],
        reverse=True,
    )
    return {"method": "SHAP", "available": True, "top_features": ranked[:10]}


def train_for_disease(disease_key: str, cfg: dict) -> dict:
    print(f"\n{'='*60}\nTraining models for: {cfg['display_name']}\n{'='*60}")
    df = pd.read_csv(PROCESSED_DIR / cfg["file"])
    target_col = cfg["target_col"]

    feature_cols = [c for c in df.columns if c != target_col]
    numeric_cols = cfg["numeric_cols"] if cfg["numeric_cols"] is not None else feature_cols
    categorical_cols = cfg["categorical_cols"]

    X = df[feature_cols]
    y = df[target_col]

    # Stratified split BEFORE any fitting (prevents data leakage)
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, stratify=y, random_state=RANDOM_STATE
    )

    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=RANDOM_STATE)
    model_specs = get_model_specs()

    results = []
    curves = {}
    trained_pipelines = {}

    for model_name, (estimator, param_grid) in model_specs.items():
        preprocessor = build_preprocessor(numeric_cols, categorical_cols)
        pipeline = Pipeline([
            ("preprocessor", preprocessor),
            ("classifier", estimator),
        ])

        grid = GridSearchCV(
            pipeline,
            param_grid=param_grid,
            cv=cv,
            scoring="roc_auc",
            n_jobs=2,
            refit=True,
        )
        grid.fit(X_train, y_train)
        best_pipe = grid.best_estimator_
        trained_pipelines[model_name] = best_pipe

        y_pred = best_pipe.predict(X_test)
        y_prob = best_pipe.predict_proba(X_test)[:, 1]

        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, zero_division=0))
        rec = float(recall_score(y_test, y_pred, zero_division=0))
        f1 = float(f1_score(y_test, y_pred, zero_division=0))
        auc = float(roc_auc_score(y_test, y_prob))
        cm = confusion_matrix(y_test, y_pred)
        tn, fp, fn, tp = cm.ravel()
        fnr = float(fn / (fn + tp)) if (fn + tp) > 0 else 0.0

        # Composite medical selection score prioritizing Recall & ROC-AUC
        composite_score = 0.40 * rec + 0.35 * auc + 0.25 * f1

        fpr, tpr, _ = roc_curve(y_test, y_prob)
        pr_prec, pr_rec, _ = precision_recall_curve(y_test, y_prob)

        # Downsample curve points for compact JSON storage
        step_roc = max(1, len(fpr) // 40)
        step_pr = max(1, len(pr_rec) // 40)
        curves[model_name] = {
            "fpr": [round(float(x), 4) for x in fpr[::step_roc]] + ([round(float(fpr[-1]), 4)] if len(fpr) > 1 else []),
            "tpr": [round(float(x), 4) for x in tpr[::step_roc]] + ([round(float(tpr[-1]), 4)] if len(tpr) > 1 else []),
            "pr_recall": [round(float(x), 4) for x in pr_rec[::step_pr]],
            "pr_precision": [round(float(x), 4) for x in pr_prec[::step_pr]],
        }

        res_entry = {
            "model": model_name,
            "cv_roc_auc": round(float(grid.best_score_), 4),
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4),
            "roc_auc": round(auc, 4),
            "false_negative_rate": round(fnr, 4),
            "composite_score": round(composite_score, 4),
            "confusion_matrix": cm.tolist(),
            "best_params": {k.replace("classifier__", ""): v for k, v in grid.best_params_.items()},
            "classification_report": classification_report(y_test, y_pred, output_dict=True),
        }
        results.append(res_entry)
        print(
            f"  {model_name:<24} | CV AUC: {res_entry['cv_roc_auc']:.4f} | "
            f"Test Acc: {acc:.4f} | Recall: {rec:.4f} | F1: {f1:.4f} | AUC: {auc:.4f} | FNR: {fnr:.4f}"
        )

    # Select best model based on composite medical score (tie-break by test ROC-AUC)
    best_entry = max(results, key=lambda r: (r["composite_score"], r["roc_auc"]))
    best_model_name = best_entry["model"]
    best_pipeline = trained_pipelines[best_model_name]

    print(f"--> Selected Best Model for {cfg['display_name']}: {best_model_name} (Composite={best_entry['composite_score']:.4f}, Recall={best_entry['recall']:.4f}, AUC={best_entry['roc_auc']:.4f})")

    # Feature importance & SHAP
    importances = extract_feature_importance(best_pipeline, X_test, y_test, feature_cols)
    shap_summary = compute_shap_background_summary(best_pipeline, X_train, feature_cols)

    # Compute training medians/modes for safe reference defaults
    feature_stats = {}
    for col in feature_cols:
        if col in categorical_cols:
            feature_stats[col] = {"type": "categorical", "default": float(X_train[col].mode()[0])}
        else:
            feature_stats[col] = {
                "type": "numeric",
                "median": round(float(X_train[col].median()), 4),
                "mean": round(float(X_train[col].mean()), 4),
                "std": round(float(X_train[col].std()), 4),
                "min": round(float(X_train[col].min()), 4),
                "max": round(float(X_train[col].max()), 4),
            }

    # Save visualizations
    save_evaluation_plots(disease_key, cfg["display_name"], results, best_model_name, curves)
    save_feature_importance_plot(disease_key, cfg["display_name"], best_model_name, importances)

    # Phase 6: Save model pipeline & metadata
    disease_model_dir = MODELS_DIR / disease_key
    disease_model_dir.mkdir(parents=True, exist_ok=True)
    joblib.dump(best_pipeline, disease_model_dir / "best_model.joblib")

    metadata = {
        "disease": disease_key,
        "display_name": cfg["display_name"],
        "selected_model": best_model_name,
        "selection_criterion": "Composite Medical Score = 0.40*Recall + 0.35*ROC_AUC + 0.25*F1",
        "trained_at": datetime.now(timezone.utc).isoformat(),
        "dataset_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "feature_columns": feature_cols,
        "numeric_columns": numeric_cols,
        "categorical_columns": categorical_cols,
        "positive_label": cfg["positive_label"],
        "negative_label": cfg["negative_label"],
        "best_metrics": {k: best_entry[k] for k in ["accuracy", "precision", "recall", "f1_score", "roc_auc", "false_negative_rate", "cv_roc_auc", "confusion_matrix"]},
        "feature_importance": importances,
        "shap_summary": shap_summary,
        "feature_stats": feature_stats,
    }
    with open(disease_model_dir / "metadata.json", "w", encoding="utf-8") as f:
        json.dump(metadata, f, indent=2)

    disease_metrics_payload = {
        "disease": disease_key,
        "display_name": cfg["display_name"],
        "selected_model": best_model_name,
        "selection_criterion": metadata["selection_criterion"],
        "dataset_rows": int(len(df)),
        "train_rows": int(len(X_train)),
        "test_rows": int(len(X_test)),
        "models": results,
        "curves": curves,
        "feature_importance": importances,
        "shap_summary": shap_summary,
    }
    METRICS_DIR.mkdir(parents=True, exist_ok=True)
    with open(METRICS_DIR / f"{disease_key}_metrics.json", "w", encoding="utf-8") as f:
        json.dump(disease_metrics_payload, f, indent=2)

    return disease_metrics_payload


def main():
    all_summary = {}
    for disease_key, cfg in DATASET_CONFIGS.items():
        all_summary[disease_key] = train_for_disease(disease_key, cfg)

    with open(METRICS_DIR / "all_models_summary.json", "w", encoding="utf-8") as f:
        json.dump(all_summary, f, indent=2)

    print("\nAll models trained, evaluated, and saved successfully.")


if __name__ == "__main__":
    main()

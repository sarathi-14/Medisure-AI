import json
from pathlib import Path
from typing import Any

import joblib
import numpy as np
import pandas as pd
import shap
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.tree import DecisionTreeClassifier
from xgboost import XGBClassifier

from app.config import settings
from app.schemas.prediction import FeatureContribution, PredictionResponse


class MLModelService:
    """Loads serialized Scikit-learn pipelines and metadata, and serves predictions with explanations."""

    def __init__(self, models_dir: Path | None = None, metrics_dir: Path | None = None):
        self.models_dir = models_dir or settings.MODELS_DIR
        self.metrics_dir = metrics_dir or settings.METRICS_DIR
        self.pipelines: dict[str, Any] = {}
        self.metadata: dict[str, dict] = {}
        self.explainers: dict[str, Any] = {}
        self._loaded = False

    def load_all(self) -> None:
        for disease in ("heart", "diabetes", "breast_cancer"):
            disease_dir = self.models_dir / disease
            model_path = disease_dir / "best_model.joblib"
            meta_path = disease_dir / "metadata.json"

            if not model_path.exists() or not meta_path.exists():
                raise FileNotFoundError(f"Missing model artifacts for '{disease}'")

            pipeline = joblib.load(model_path)
            with open(meta_path, "r", encoding="utf-8") as f:
                meta = json.load(f)

            self.pipelines[disease] = pipeline
            self.metadata[disease] = meta
            self.explainers[disease] = self._build_explainer(pipeline)

        self._loaded = True

    def _build_explainer(self, pipeline: Any):
        clf = pipeline.named_steps.get("classifier")
        if isinstance(clf, (RandomForestClassifier, GradientBoostingClassifier, DecisionTreeClassifier, XGBClassifier)):
            try:
                return shap.TreeExplainer(clf)
            except Exception:
                return None
        return None

    def ensure_loaded(self) -> None:
        if not self._loaded:
            self.load_all()

    def predict(self, disease: str, payload: dict[str, Any]) -> PredictionResponse:
        self.ensure_loaded()
        if disease not in self.pipelines:
            raise KeyError(f"Unsupported disease module: {disease}")

        pipeline = self.pipelines[disease]
        meta = self.metadata[disease]
        feature_cols: list[str] = meta["feature_columns"]

        # Construct DataFrame in exact training column order
        row = {col: payload[col] for col in feature_cols}
        df_input = pd.DataFrame([row], columns=feature_cols)

        pred_class = int(pipeline.predict(df_input)[0])
        prob = float(pipeline.predict_proba(df_input)[0][1])
        prob = max(0.0, min(1.0, round(prob, 4)))

        if prob < 0.35:
            risk_level = "Low"
        elif prob < 0.65:
            risk_level = "Moderate"
        else:
            risk_level = "High"

        predicted_label = meta["positive_label"] if pred_class == 1 else meta["negative_label"]
        likelihood_phrase = "a higher likelihood" if pred_class == 1 else "a lower likelihood"
        interpretation = (
            f"The {meta['selected_model']} model indicates {likelihood_phrase} of "
            f"{meta['display_name'].lower()} (estimated probability: {prob * 100:.1f}%, "
            f"{risk_level.lower()} risk tier). This is an algorithmic risk estimate, not a clinical diagnosis."
        )

        top_features = self._explain_instance(disease, pipeline, meta, df_input, row)

        return PredictionResponse(
            disease=disease,
            predicted_class=pred_class,
            predicted_label=predicted_label,
            probability=prob,
            risk_level=risk_level,
            model_name=meta["selected_model"],
            interpretation=interpretation,
            top_contributing_features=top_features,
        )

    def _explain_instance(
        self, disease: str, pipeline: Any, meta: dict, df_input: pd.DataFrame, row: dict
    ) -> list[FeatureContribution]:
        feature_cols: list[str] = meta["feature_columns"]
        prep = pipeline.named_steps["preprocessor"]
        clf = pipeline.named_steps["classifier"]
        transformed_names = list(prep.get_feature_names_out())

        contrib_map: dict[str, float] | None = None
        explainer = self.explainers.get(disease)

        try:
            X_t = prep.transform(df_input)
            if explainer is not None:
                sv = explainer.shap_values(X_t)
                if isinstance(sv, list):
                    sv = sv[1]
                elif getattr(sv, "ndim", 2) == 3:
                    sv = sv[:, :, 1]
                vals = np.asarray(sv[0], dtype=float)
                contrib_map = self._aggregate_transformed_values(transformed_names, vals, feature_cols)
            elif isinstance(clf, LogisticRegression):
                vals = np.asarray(X_t[0] * clf.coef_[0], dtype=float)
                contrib_map = self._aggregate_transformed_values(transformed_names, vals, feature_cols)
        except Exception:
            contrib_map = None

        if contrib_map is not None:
            total_abs = sum(abs(v) for v in contrib_map.values()) or 1.0
            ranked = sorted(contrib_map.items(), key=lambda kv: abs(kv[1]), reverse=True)[:5]
            return [
                FeatureContribution(
                    feature=feat,
                    value=float(row[feat]),
                    importance=round(abs(val) / total_abs, 4),
                    direction="Increases Risk" if val >= 0 else "Decreases Risk",
                )
                for feat, val in ranked
            ]

        # Fallback: global model feature importance combined with deviation from training median
        global_imp = meta.get("feature_importance", [])[:5]
        stats = meta.get("feature_stats", {})
        contributions = []
        for item in global_imp:
            feat = item["feature"]
            val = float(row[feat])
            f_stat = stats.get(feat, {})
            ref = f_stat.get("median", f_stat.get("default", val))
            direction = "Above Reference" if val > ref else ("Below Reference" if val < ref else "At Reference")
            contributions.append(
                FeatureContribution(
                    feature=feat,
                    value=val,
                    importance=float(item["importance"]),
                    direction=direction,
                )
            )
        return contributions

    @staticmethod
    def _aggregate_transformed_values(
        transformed_names: list[str], vals: np.ndarray, feature_cols: list[str]
    ) -> dict[str, float]:
        agg = {col: 0.0 for col in feature_cols}
        for t_name, val in zip(transformed_names, vals):
            clean = t_name.split("__", 1)[-1]
            for col in sorted(feature_cols, key=len, reverse=True):
                if clean == col or clean.startswith(f"{col}_"):
                    agg[col] += float(val)
                    break
        return agg

    def get_models_info(self) -> dict[str, Any]:
        self.ensure_loaded()
        return {
            disease: {
                "display_name": meta["display_name"],
                "selected_model": meta["selected_model"],
                "selection_criterion": meta["selection_criterion"],
                "dataset_rows": meta["dataset_rows"],
                "train_rows": meta["train_rows"],
                "test_rows": meta["test_rows"],
                "feature_count": len(meta["feature_columns"]),
                "feature_columns": meta["feature_columns"],
                "best_metrics": meta["best_metrics"],
                "feature_importance": meta["feature_importance"][:10],
            }
            for disease, meta in self.metadata.items()
        }

    def get_all_metrics(self) -> dict[str, Any]:
        summary_path = self.metrics_dir / "all_models_summary.json"
        if not summary_path.exists():
            raise FileNotFoundError("Model metrics summary not found")
        with open(summary_path, "r", encoding="utf-8") as f:
            return json.load(f)


ml_service = MLModelService()

"""
Phase 4: Exploratory Data Analysis (EDA) for MediSure AI.

Generates comprehensive visualizations and statistical summaries for:
1. Heart Disease (Cleveland)
2. Pima Indians Diabetes
3. Breast Cancer Wisconsin (Diagnostic)

Outputs saved to outputs/visualizations/<disease>/ and outputs/reports/.
"""

import json
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
import pandas as pd
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parents[2]
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
VIZ_DIR = PROJECT_ROOT / "outputs" / "visualizations"
REPORTS_DIR = PROJECT_ROOT / "outputs" / "reports"

sns.set_theme(style="whitegrid", palette="deep")


def save_missing_plot(df: pd.DataFrame, name: str, out_dir: Path):
    missing = df.isna().sum()
    missing = missing[missing > 0]
    fig, ax = plt.subplots(figsize=(8, 4))
    if len(missing) == 0:
        ax.text(0.5, 0.5, "No Missing Values Detected", ha="center", va="center", fontsize=14, color="#0f766e")
        ax.set_axis_off()
    else:
        missing.sort_values(ascending=True).plot(kind="barh", ax=ax, color="#0284c7")
        ax.set_xlabel("Missing Value Count")
        ax.set_ylabel("Feature")
    ax.set_title(f"{name} - Missing Values Analysis")
    plt.tight_layout()
    plt.savefig(out_dir / "missing_values.png", dpi=150)
    plt.close(fig)


def save_target_plot(df: pd.DataFrame, target_col: str, labels: dict, name: str, out_dir: Path):
    counts = df[target_col].value_counts().sort_index()
    fig, ax = plt.subplots(figsize=(6, 4))
    bar_labels = [labels.get(int(k), str(k)) for k in counts.index]
    bars = ax.bar(bar_labels, counts.values, color=["#0ea5e9", "#ef4444"])
    for bar in bars:
        h = bar.get_height()
        ax.annotate(f"{int(h)} ({h / len(df) * 100:.1f}%)",
                    xy=(bar.get_x() + bar.get_width() / 2, h),
                    xytext=(0, 4), textcoords="offset points", ha="center", fontsize=10)
    ax.set_title(f"{name} - Target Class Distribution")
    ax.set_ylabel("Patient Count")
    ax.set_ylim(0, max(counts.values) * 1.18)
    plt.tight_layout()
    plt.savefig(out_dir / "target_distribution.png", dpi=150)
    plt.close(fig)


def save_histograms(df: pd.DataFrame, target_col: str, name: str, out_dir: Path, max_cols: int = 12):
    num_cols = [c for c in df.columns if c != target_col][:max_cols]
    n = len(num_cols)
    ncols = 3
    nrows = int(np.ceil(n / ncols))
    fig, axes = plt.subplots(nrows, ncols, figsize=(14, 3.6 * nrows))
    axes = np.array(axes).flatten()
    for i, col in enumerate(num_cols):
        sns.histplot(df[col].dropna(), kde=True, ax=axes[i], color="#0284c7", bins=20)
        axes[i].set_title(col, fontsize=10)
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    fig.suptitle(f"{name} - Feature Distributions", fontsize=14, y=1.01)
    plt.tight_layout()
    plt.savefig(out_dir / "feature_distributions.png", dpi=150, bbox_inches="tight")
    plt.close(fig)


def save_boxplots(df: pd.DataFrame, target_col: str, name: str, out_dir: Path, max_cols: int = 12):
    num_cols = [c for c in df.columns if c != target_col][:max_cols]
    n = len(num_cols)
    ncols = 3
    nrows = int(np.ceil(n / ncols))
    fig, axes = plt.subplots(nrows, ncols, figsize=(14, 3.4 * nrows))
    axes = np.array(axes).flatten()
    for i, col in enumerate(num_cols):
        sns.boxplot(x=df[target_col], y=df[col], ax=axes[i], palette=["#38bdf8", "#f87171"])
        axes[i].set_title(col, fontsize=10)
        axes[i].set_xlabel(target_col)
    for j in range(i + 1, len(axes)):
        axes[j].set_visible(False)
    fig.suptitle(f"{name} - Outlier & Target Relationship Boxplots", fontsize=14, y=1.01)
    plt.tight_layout()
    plt.savefig(out_dir / "boxplots_outliers.png", dpi=150, bbox_inches="tight")
    plt.close(fig)


def save_correlation_heatmap(df: pd.DataFrame, target_col: str, name: str, out_dir: Path, max_cols: int = 16):
    corr = df.corr(numeric_only=True)
    if len(corr.columns) > max_cols:
        top_cols = corr[target_col].abs().sort_values(ascending=False).head(max_cols).index
        corr = corr.loc[top_cols, top_cols]
    fig, ax = plt.subplots(figsize=(11, 9))
    sns.heatmap(corr, annot=len(corr.columns) <= 16, fmt=".2f", cmap="coolwarm", center=0, ax=ax,
                annot_kws={"size": 8})
    ax.set_title(f"{name} - Correlation Heatmap")
    plt.tight_layout()
    plt.savefig(out_dir / "correlation_heatmap.png", dpi=150)
    plt.close(fig)


def analyze_dataset(key: str, filename: str, target_col: str, labels: dict, display_name: str) -> dict:
    df = pd.read_csv(PROCESSED_DIR / filename)
    out_dir = VIZ_DIR / key
    out_dir.mkdir(parents=True, exist_ok=True)

    save_missing_plot(df, display_name, out_dir)
    save_target_plot(df, target_col, labels, display_name, out_dir)
    save_histograms(df, target_col, display_name, out_dir)
    save_boxplots(df, target_col, display_name, out_dir)
    save_correlation_heatmap(df, target_col, display_name, out_dir)

    corr_with_target = df.corr(numeric_only=True)[target_col].drop(target_col).sort_values(key=abs, ascending=False)
    top_corr = {k: round(float(v), 4) for k, v in corr_with_target.head(8).items()}

    desc = df.describe().round(3).to_dict()
    return {
        "display_name": display_name,
        "rows": int(df.shape[0]),
        "features": int(df.shape[1] - 1),
        "target_col": target_col,
        "target_distribution": {labels.get(int(k), str(k)): int(v) for k, v in df[target_col].value_counts().to_dict().items()},
        "missing_cells": int(df.isna().sum().sum()),
        "top_target_correlations": top_corr,
        "summary_stats": desc,
    }


def main():
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)
    eda_summary = {
        "heart": analyze_dataset(
            "heart", "heart_processed.csv", "target",
            {0: "No Heart Disease", 1: "Heart Disease"}, "Heart Disease (Cleveland)"
        ),
        "diabetes": analyze_dataset(
            "diabetes", "diabetes_processed.csv", "Outcome",
            {0: "No Diabetes", 1: "Diabetes"}, "Pima Indians Diabetes"
        ),
        "breast_cancer": analyze_dataset(
            "breast_cancer", "breast_cancer_processed.csv", "diagnosis",
            {0: "Benign", 1: "Malignant"}, "Breast Cancer Wisconsin"
        ),
    }

    with open(REPORTS_DIR / "eda_summary.json", "w", encoding="utf-8") as f:
        json.dump(eda_summary, f, indent=2)

    print("EDA visualizations and summary generated successfully.")


if __name__ == "__main__":
    main()

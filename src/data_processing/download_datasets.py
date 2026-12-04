"""
Phase 2: Dataset Collection & Quality Audit Script for MediSure AI.

Downloads original, un-modified datasets from legitimate public sources:
1. Heart Disease (UCI Cleveland Heart Disease Dataset - ID 45)
2. Diabetes (Pima Indians Diabetes Dataset - NIDDK / OpenML ID 37)
3. Breast Cancer (UCI Breast Cancer Wisconsin Diagnostic - ID 17)

Saves raw datasets to data/raw/ and generates a comprehensive
Dataset Quality Audit Report and Data Dictionary.
"""

import json
import os
from datetime import datetime, timezone
from pathlib import Path
import requests
import pandas as pd
import numpy as np

PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = PROJECT_ROOT / "data" / "raw"
REPORTS_DIR = PROJECT_ROOT / "outputs" / "reports"

HEART_COLUMNS = [
    "age", "sex", "cp", "trestbps", "chol", "fbs", "restecg",
    "thalach", "exang", "oldpeak", "slope", "ca", "thal", "target"
]

DIABETES_COLUMNS = [
    "Pregnancies", "Glucose", "BloodPressure", "SkinThickness",
    "Insulin", "BMI", "DiabetesPedigreeFunction", "Age", "Outcome"
]

WDBC_BASE_FEATURES = [
    "radius", "texture", "perimeter", "area", "smoothness",
    "compactness", "concavity", "concave_points", "symmetry", "fractal_dimension"
]
WDBC_COLUMNS = (
    ["id", "diagnosis"]
    + [f"{feat}_mean" for feat in WDBC_BASE_FEATURES]
    + [f"{feat}_se" for feat in WDBC_BASE_FEATURES]
    + [f"{feat}_worst" for feat in WDBC_BASE_FEATURES]
)

DATASET_SOURCES = {
    "heart": {
        "name": "UCI Heart Disease (Cleveland)",
        "url": "https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data",
        "info_url": "https://archive.ics.uci.edu/dataset/45/heart+disease",
        "license": "CC BY 4.0",
        "attribution": "Detrano, R., Janosi, A., Steinbrunn, W., Pfisterer, M., Schmid, J., Sandhu, S., Guppy, K., Lee, S., & Froelicher, V. (1988). Cleveland Clinic Foundation / UCI ML Repository.",
        "raw_file": "heart_cleveland_raw.csv",
    },
    "diabetes": {
        "name": "Pima Indians Diabetes Dataset",
        "url": "https://raw.githubusercontent.com/jbrownlee/Datasets/master/pima-indians-diabetes.data.csv",
        "fallback_url": "https://www.openml.org/data/get_csv/37/dataset_37_diabetes.arff",
        "info_url": "https://www.openml.org/d/37",
        "license": "Public Domain / CC0 (NIDDK)",
        "attribution": "Smith, J.W., Everhart, J.E., Dickson, W.C., Knowler, W.C., & Johannes, R.S. (1988). Using the ADAP learning algorithm to forecast the onset of diabetes mellitus. National Institute of Diabetes and Digestive and Kidney Diseases.",
        "raw_file": "pima_diabetes_raw.csv",
    },
    "breast_cancer": {
        "name": "UCI Breast Cancer Wisconsin (Diagnostic)",
        "url": "https://archive.ics.uci.edu/ml/machine-learning-databases/breast-cancer-wisconsin/wdbc.data",
        "info_url": "https://archive.ics.uci.edu/dataset/17/breast+cancer+wisconsin+diagnostic",
        "license": "CC BY 4.0",
        "attribution": "Wolberg, W., Mangasarian, O., Street, N., & Street, W. (1995). Breast Cancer Wisconsin (Diagnostic). UCI Machine Learning Repository.",
        "raw_file": "wdbc_breast_cancer_raw.csv",
    },
}


def download_text(url: str, timeout: int = 30) -> str:
    resp = requests.get(url, timeout=timeout)
    resp.raise_for_status()
    return resp.text


def download_heart() -> pd.DataFrame:
    meta = DATASET_SOURCES["heart"]
    text = download_text(meta["url"])
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    rows = [line.split(",") for line in lines]
    df = pd.DataFrame(rows, columns=HEART_COLUMNS)
    out_path = RAW_DIR / meta["raw_file"]
    df.to_csv(out_path, index=False)
    print(f"[Heart] Saved raw dataset to {out_path} ({df.shape[0]} rows, {df.shape[1]} cols)")
    return df


def download_diabetes() -> pd.DataFrame:
    meta = DATASET_SOURCES["diabetes"]
    try:
        text = download_text(meta["url"])
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        rows = [line.split(",") for line in lines]
        df = pd.DataFrame(rows, columns=DIABETES_COLUMNS)
    except Exception:
        text = download_text(meta["fallback_url"])
        from io import StringIO
        df = pd.read_csv(StringIO(text))
        df.columns = DIABETES_COLUMNS
        df["Outcome"] = df["Outcome"].replace({"tested_positive": 1, "tested_negative": 0})
    out_path = RAW_DIR / meta["raw_file"]
    df.to_csv(out_path, index=False)
    print(f"[Diabetes] Saved raw dataset to {out_path} ({df.shape[0]} rows, {df.shape[1]} cols)")
    return df


def download_breast_cancer() -> pd.DataFrame:
    meta = DATASET_SOURCES["breast_cancer"]
    text = download_text(meta["url"])
    lines = [line.strip() for line in text.splitlines() if line.strip()]
    rows = [line.split(",") for line in lines]
    df = pd.DataFrame(rows, columns=WDBC_COLUMNS)
    out_path = RAW_DIR / meta["raw_file"]
    df.to_csv(out_path, index=False)
    print(f"[Breast Cancer] Saved raw dataset to {out_path} ({df.shape[0]} rows, {df.shape[1]} cols)")
    return df


def audit_dataset(name: str, df: pd.DataFrame, target_col: str, zero_invalid_cols=None) -> dict:
    df_check = df.replace("?", np.nan)
    missing_counts = df_check.isna().sum().to_dict()
    duplicates = int(df_check.duplicated().sum())

    zero_issues = {}
    if zero_invalid_cols:
        for col in zero_invalid_cols:
            num_series = pd.to_numeric(df_check[col], errors="coerce")
            zero_issues[col] = int((num_series == 0).sum())

    return {
        "dataset": name,
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "column_names": list(df.columns),
        "missing_values_per_col": {k: int(v) for k, v in missing_counts.items() if v > 0},
        "total_missing_cells": int(sum(missing_counts.values())),
        "duplicate_rows": duplicates,
        "implausible_zeros": zero_issues,
        "target_distribution": df[target_col].value_counts(dropna=False).to_dict(),
    }


def main():
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    df_heart = download_heart()
    df_diabetes = download_diabetes()
    df_bc = download_breast_cancer()

    audits = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "sources": DATASET_SOURCES,
        "audits": {
            "heart": audit_dataset("Heart Disease (Cleveland)", df_heart, "target"),
            "diabetes": audit_dataset(
                "Pima Indians Diabetes",
                df_diabetes,
                "Outcome",
                zero_invalid_cols=["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"],
            ),
            "breast_cancer": audit_dataset("Breast Cancer Wisconsin (Diagnostic)", df_bc, "diagnosis"),
        },
    }

    audit_json_path = REPORTS_DIR / "raw_dataset_audit.json"
    with open(audit_json_path, "w", encoding="utf-8") as f:
        json.dump(audits, f, indent=2, default=str)
    print(f"Saved raw dataset quality audit to {audit_json_path}")


if __name__ == "__main__":
    main()

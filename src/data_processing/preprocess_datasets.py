"""
Phase 3: Dataset Cleaning & Structural Preprocessing for MediSure AI.

Applies deterministic, leakage-free structural cleaning to raw datasets:
- Standardizes missing value markers ('?' -> NaN)
- Replaces biologically implausible zeros with NaN (for Diabetes only, excluding Pregnancies)
- Encodes binary targets consistently (0 = Negative/Benign, 1 = Positive/Malignant)
- Drops non-predictive identifiers (Breast Cancer 'id')
- Leaves statistical imputation & scaling to Scikit-learn Pipelines fit on train splits only.
"""

import json
from pathlib import Path
import numpy as np
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[2]
RAW_DIR = PROJECT_ROOT / "data" / "raw"
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"
REPORTS_DIR = PROJECT_ROOT / "outputs" / "reports"


def preprocess_heart() -> dict:
    raw_path = RAW_DIR / "heart_cleveland_raw.csv"
    df = pd.read_csv(raw_path, na_values=["?"])

    for col in df.columns:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Standardize target: 0 -> 0 (No Heart Disease), 1..4 -> 1 (Heart Disease Present)
    df["target"] = (df["target"] > 0).astype(int)

    # Remove exact duplicates if any
    before_dups = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    dups_removed = before_dups - len(df)

    out_path = PROCESSED_DIR / "heart_processed.csv"
    df.to_csv(out_path, index=False)

    return {
        "file": str(out_path.relative_to(PROJECT_ROOT)),
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "duplicates_removed": int(dups_removed),
        "missing_values": {k: int(v) for k, v in df.isna().sum().items() if v > 0},
        "target_counts": {str(k): int(v) for k, v in df["target"].value_counts().to_dict().items()},
    }


def preprocess_diabetes() -> dict:
    raw_path = RAW_DIR / "pima_diabetes_raw.csv"
    df = pd.read_csv(raw_path)

    for col in df.columns:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    # Biologically implausible zeros -> NaN (Pregnancies=0 is valid and preserved)
    zero_invalid_cols = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
    zeros_converted = {}
    for col in zero_invalid_cols:
        zero_count = int((df[col] == 0).sum())
        zeros_converted[col] = zero_count
        df.loc[df[col] == 0, col] = np.nan

    df["Outcome"] = df["Outcome"].astype(int)

    before_dups = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    dups_removed = before_dups - len(df)

    out_path = PROCESSED_DIR / "diabetes_processed.csv"
    df.to_csv(out_path, index=False)

    return {
        "file": str(out_path.relative_to(PROJECT_ROOT)),
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "duplicates_removed": int(dups_removed),
        "implausible_zeros_converted_to_nan": zeros_converted,
        "missing_values": {k: int(v) for k, v in df.isna().sum().items() if v > 0},
        "target_counts": {str(k): int(v) for k, v in df["Outcome"].value_counts().to_dict().items()},
    }


def preprocess_breast_cancer() -> dict:
    raw_path = RAW_DIR / "wdbc_breast_cancer_raw.csv"
    df = pd.read_csv(raw_path)

    # Drop patient ID (non-predictive identifier)
    if "id" in df.columns:
        df = df.drop(columns=["id"])

    # Encode target: B -> 0 (Benign), M -> 1 (Malignant)
    df["diagnosis"] = df["diagnosis"].map({"B": 0, "M": 1}).astype(int)

    feature_cols = [c for c in df.columns if c != "diagnosis"]
    for col in feature_cols:
        df[col] = pd.to_numeric(df[col], errors="coerce")

    before_dups = len(df)
    df = df.drop_duplicates().reset_index(drop=True)
    dups_removed = before_dups - len(df)

    out_path = PROCESSED_DIR / "breast_cancer_processed.csv"
    df.to_csv(out_path, index=False)

    return {
        "file": str(out_path.relative_to(PROJECT_ROOT)),
        "rows": int(df.shape[0]),
        "columns": int(df.shape[1]),
        "duplicates_removed": int(dups_removed),
        "missing_values": {k: int(v) for k, v in df.isna().sum().items() if v > 0},
        "target_counts": {str(k): int(v) for k, v in df["diagnosis"].value_counts().to_dict().items()},
    }


def main():
    PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
    REPORTS_DIR.mkdir(parents=True, exist_ok=True)

    summary = {
        "heart": preprocess_heart(),
        "diabetes": preprocess_diabetes(),
        "breast_cancer": preprocess_breast_cancer(),
    }

    report_path = REPORTS_DIR / "preprocessing_report.json"
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2)

    print("Preprocessing complete:")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()

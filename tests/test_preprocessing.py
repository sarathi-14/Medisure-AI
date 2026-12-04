from pathlib import Path
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[1]
PROCESSED_DIR = PROJECT_ROOT / "data" / "processed"


def test_processed_datasets_exist():
    assert (PROCESSED_DIR / "heart_processed.csv").exists()
    assert (PROCESSED_DIR / "diabetes_processed.csv").exists()
    assert (PROCESSED_DIR / "breast_cancer_processed.csv").exists()


def test_diabetes_implausible_zeros_removed_and_pregnancies_kept():
    df = pd.read_csv(PROCESSED_DIR / "diabetes_processed.csv")
    # Pregnancies=0 is biologically valid and must be preserved
    assert (df["Pregnancies"] == 0).sum() > 0
    # Implausible zeros in Glucose, BloodPressure, SkinThickness, Insulin, BMI must be NaN (not 0)
    for col in ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]:
        assert (df[col] == 0).sum() == 0
    assert df["Outcome"].isin([0, 1]).all()


def test_heart_target_binarized():
    df = pd.read_csv(PROCESSED_DIR / "heart_processed.csv")
    assert df["target"].isin([0, 1]).all()
    assert df.shape == (303, 14)


def test_breast_cancer_id_dropped_and_target_encoded():
    df = pd.read_csv(PROCESSED_DIR / "breast_cancer_processed.csv")
    assert "id" not in df.columns
    assert df["diagnosis"].isin([0, 1]).all()
    assert df.shape == (569, 31)

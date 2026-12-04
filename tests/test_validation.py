import sys
from pathlib import Path
import pytest
from pydantic import ValidationError

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.schemas.prediction import (  # noqa: E402
    BreastCancerInput,
    DiabetesInput,
    HeartDiseaseInput,
)


def test_heart_invalid_range_rejected():
    with pytest.raises(ValidationError):
        HeartDiseaseInput(
            age=300,  # invalid age > 110
            sex=1, cp=1, trestbps=120, chol=200,
            fbs=0, restecg=0, thalach=150, exang=0, oldpeak=1.0,
            slope=1, ca=0, thal=3,
        )


def test_diabetes_implausible_zero_glucose_rejected():
    with pytest.raises(ValidationError):
        DiabetesInput(
            Pregnancies=2, Glucose=0,  # invalid glucose <= 20
            BloodPressure=70, SkinThickness=25,
            Insulin=100, BMI=28.0, DiabetesPedigreeFunction=0.5, Age=35,
        )


def test_breast_cancer_missing_field_rejected():
    with pytest.raises(ValidationError):
        BreastCancerInput(radius_mean=14.0)

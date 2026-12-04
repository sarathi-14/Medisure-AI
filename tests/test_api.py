import sys
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parents[1] / "backend"
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.routes.info import get_metrics, get_models, health_check  # noqa: E402
from app.routes.predict import (  # noqa: E402
    predict_breast_cancer,
    predict_diabetes,
    predict_heart,
)
from app.schemas.prediction import (  # noqa: E402
    BreastCancerInput,
    DiabetesInput,
    HeartDiseaseInput,
)


def test_health_endpoint():
    data = health_check()
    assert data["status"] == "healthy"
    assert set(data["models_loaded"]) == {"heart", "diabetes", "breast_cancer"}


def test_models_and_metrics_endpoints():
    models_data = get_models()
    assert "heart" in models_data and "diabetes" in models_data and "breast_cancer" in models_data

    metrics_data = get_metrics()
    assert len(metrics_data["heart"]["models"]) == 6


def test_predict_heart():
    payload = HeartDiseaseInput(
        age=63, sex=1, cp=1, trestbps=145, chol=233,
        fbs=1, restecg=2, thalach=150, exang=0, oldpeak=2.3,
        slope=3, ca=0, thal=6,
    )
    res = predict_heart(payload)
    assert res.disease == "heart"
    assert res.predicted_class in (0, 1)
    assert 0.0 <= res.probability <= 1.0
    assert len(res.top_contributing_features) > 0
    assert "educational Machine Learning project" in res.disclaimer


def test_predict_diabetes():
    payload = DiabetesInput(
        Pregnancies=6, Glucose=148, BloodPressure=72, SkinThickness=35,
        Insulin=125, BMI=33.6, DiabetesPedigreeFunction=0.627, Age=50,
    )
    res = predict_diabetes(payload)
    assert res.disease == "diabetes"
    assert res.predicted_class in (0, 1)
    assert 0.0 <= res.probability <= 1.0
    assert len(res.top_contributing_features) > 0


def test_predict_breast_cancer():
    payload = BreastCancerInput(
        radius_mean=17.99, texture_mean=10.38, perimeter_mean=122.8, area_mean=1001.0,
        smoothness_mean=0.1184, compactness_mean=0.2776, concavity_mean=0.3001,
        concave_points_mean=0.1471, symmetry_mean=0.2419, fractal_dimension_mean=0.07871,
        radius_se=1.095, texture_se=0.9053, perimeter_se=8.589, area_se=153.4,
        smoothness_se=0.006399, compactness_se=0.04904, concavity_se=0.05373,
        concave_points_se=0.01587, symmetry_se=0.03003, fractal_dimension_se=0.006193,
        radius_worst=25.38, texture_worst=17.33, perimeter_worst=184.6, area_worst=2019.0,
        smoothness_worst=0.1622, compactness_worst=0.6656, concavity_worst=0.7119,
        concave_points_worst=0.2654, symmetry_worst=0.4601, fractal_dimension_worst=0.1189,
    )
    res = predict_breast_cancer(payload)
    assert res.disease == "breast_cancer"
    assert res.predicted_class == 1
    assert res.predicted_label == "Malignant"

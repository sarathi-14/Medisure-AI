from typing import Literal
from pydantic import BaseModel, Field


MEDICAL_DISCLAIMER = (
    "This application is an educational Machine Learning project. Predictions are based on "
    "publicly available datasets and must not be used as a substitute for professional medical "
    "diagnosis, treatment, or advice. Consult a qualified healthcare professional for medical decisions."
)


class HeartDiseaseInput(BaseModel):
    age: float = Field(..., ge=18, le=110, description="Age in years")
    sex: Literal[0, 1] = Field(..., description="Sex (1 = Male, 0 = Female)")
    cp: Literal[1, 2, 3, 4] = Field(
        ..., description="Chest pain type (1=Typical angina, 2=Atypical angina, 3=Non-anginal, 4=Asymptomatic)"
    )
    trestbps: float = Field(..., ge=70, le=250, description="Resting blood pressure (mm Hg)")
    chol: float = Field(..., ge=100, le=650, description="Serum cholesterol (mg/dl)")
    fbs: Literal[0, 1] = Field(..., description="Fasting blood sugar > 120 mg/dl (1 = True, 0 = False)")
    restecg: Literal[0, 1, 2] = Field(..., description="Resting ECG results (0=Normal, 1=ST-T abnormality, 2=LVH)")
    thalach: float = Field(..., ge=50, le=230, description="Maximum heart rate achieved (bpm)")
    exang: Literal[0, 1] = Field(..., description="Exercise-induced angina (1 = Yes, 0 = No)")
    oldpeak: float = Field(..., ge=0.0, le=10.0, description="ST depression induced by exercise relative to rest")
    slope: Literal[1, 2, 3] = Field(..., description="Slope of peak exercise ST segment (1=Upsloping, 2=Flat, 3=Downsloping)")
    ca: Literal[0, 1, 2, 3] = Field(..., description="Number of major vessels colored by fluoroscopy (0-3)")
    thal: Literal[3, 6, 7] = Field(..., description="Thalassemia (3=Normal, 6=Fixed defect, 7=Reversible defect)")


class DiabetesInput(BaseModel):
    Pregnancies: int = Field(..., ge=0, le=20, description="Number of pregnancies")
    Glucose: float = Field(..., gt=20, le=400, description="Plasma glucose concentration (mg/dL)")
    BloodPressure: float = Field(..., gt=20, le=200, description="Diastolic blood pressure (mm Hg)")
    SkinThickness: float = Field(..., gt=1, le=110, description="Triceps skin fold thickness (mm)")
    Insulin: float = Field(..., gt=1, le=900, description="2-Hour serum insulin (mu U/ml)")
    BMI: float = Field(..., gt=10, le=80, description="Body mass index (kg/m^2)")
    DiabetesPedigreeFunction: float = Field(..., gt=0.0, le=3.0, description="Diabetes pedigree function score")
    Age: int = Field(..., ge=18, le=110, description="Age in years")


class BreastCancerInput(BaseModel):
    radius_mean: float = Field(..., gt=0, le=50)
    texture_mean: float = Field(..., gt=0, le=60)
    perimeter_mean: float = Field(..., gt=0, le=300)
    area_mean: float = Field(..., gt=0, le=4000)
    smoothness_mean: float = Field(..., gt=0, le=0.5)
    compactness_mean: float = Field(..., ge=0, le=1.0)
    concavity_mean: float = Field(..., ge=0, le=1.0)
    concave_points_mean: float = Field(..., ge=0, le=0.5)
    symmetry_mean: float = Field(..., gt=0, le=0.5)
    fractal_dimension_mean: float = Field(..., gt=0, le=0.2)

    radius_se: float = Field(..., ge=0, le=10)
    texture_se: float = Field(..., ge=0, le=10)
    perimeter_se: float = Field(..., ge=0, le=50)
    area_se: float = Field(..., ge=0, le=1000)
    smoothness_se: float = Field(..., ge=0, le=0.1)
    compactness_se: float = Field(..., ge=0, le=0.5)
    concavity_se: float = Field(..., ge=0, le=0.5)
    concave_points_se: float = Field(..., ge=0, le=0.2)
    symmetry_se: float = Field(..., ge=0, le=0.2)
    fractal_dimension_se: float = Field(..., ge=0, le=0.1)

    radius_worst: float = Field(..., gt=0, le=60)
    texture_worst: float = Field(..., gt=0, le=80)
    perimeter_worst: float = Field(..., gt=0, le=400)
    area_worst: float = Field(..., gt=0, le=6000)
    smoothness_worst: float = Field(..., gt=0, le=0.5)
    compactness_worst: float = Field(..., ge=0, le=2.0)
    concavity_worst: float = Field(..., ge=0, le=2.0)
    concave_points_worst: float = Field(..., ge=0, le=0.5)
    symmetry_worst: float = Field(..., gt=0, le=1.0)
    fractal_dimension_worst: float = Field(..., gt=0, le=0.5)


class FeatureContribution(BaseModel):
    feature: str
    value: float
    importance: float
    direction: str


class PredictionResponse(BaseModel):
    disease: str
    predicted_class: int
    predicted_label: str
    probability: float = Field(..., ge=0.0, le=1.0)
    risk_level: Literal["Low", "Moderate", "High"]
    model_name: str
    interpretation: str
    top_contributing_features: list[FeatureContribution]
    disclaimer: str = MEDICAL_DISCLAIMER

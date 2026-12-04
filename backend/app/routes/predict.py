from fastapi import APIRouter, HTTPException, status

from app.schemas.prediction import (
    BreastCancerInput,
    DiabetesInput,
    HeartDiseaseInput,
    PredictionResponse,
)
from app.services.ml_service import ml_service

router = APIRouter(prefix="/predict", tags=["Predictions"])


@router.post("/heart", response_model=PredictionResponse, summary="Predict Heart Disease Risk")
def predict_heart(payload: HeartDiseaseInput) -> PredictionResponse:
    try:
        return ml_service.predict("heart", payload.model_dump())
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Heart disease model is currently unavailable.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while generating the heart disease prediction.",
        )


@router.post("/diabetes", response_model=PredictionResponse, summary="Predict Diabetes Risk")
def predict_diabetes(payload: DiabetesInput) -> PredictionResponse:
    try:
        return ml_service.predict("diabetes", payload.model_dump())
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Diabetes model is currently unavailable.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while generating the diabetes prediction.",
        )


@router.post("/breast-cancer", response_model=PredictionResponse, summary="Predict Breast Cancer Risk")
def predict_breast_cancer(payload: BreastCancerInput) -> PredictionResponse:
    try:
        return ml_service.predict("breast_cancer", payload.model_dump())
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Breast cancer model is currently unavailable.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred while generating the breast cancer prediction.",
        )

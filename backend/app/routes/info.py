from fastapi import APIRouter, HTTPException, status

from app.config import settings
from app.services.ml_service import ml_service

router = APIRouter(tags=["System & Metrics"])


@router.get("/health", summary="Health Check")
def health_check():
    try:
        ml_service.ensure_loaded()
        loaded_models = list(ml_service.pipelines.keys())
        return {
            "status": "healthy",
            "app": settings.APP_NAME,
            "version": settings.APP_VERSION,
            "models_loaded": loaded_models,
        }
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Service is starting or model artifacts are unavailable.",
        )


@router.get("/models", summary="Get Loaded Models & Metadata")
def get_models():
    try:
        return ml_service.get_models_info()
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve model metadata.",
        )


@router.get("/metrics", summary="Get Model Comparison & Evaluation Metrics")
def get_metrics():
    try:
        return ml_service.get_all_metrics()
    except FileNotFoundError:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Evaluation metrics are not available.",
        )
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to retrieve evaluation metrics.",
        )

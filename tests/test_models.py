import json
from pathlib import Path
import joblib
import pandas as pd

PROJECT_ROOT = Path(__file__).resolve().parents[1]
MODELS_DIR = PROJECT_ROOT / "backend" / "models"


def test_saved_models_and_metadata():
    for disease in ("heart", "diabetes", "breast_cancer"):
        model_path = MODELS_DIR / disease / "best_model.joblib"
        meta_path = MODELS_DIR / disease / "metadata.json"
        assert model_path.exists()
        assert meta_path.exists()

        pipe = joblib.load(model_path)
        with open(meta_path, "r", encoding="utf-8") as f:
            meta = json.load(f)

        assert "feature_columns" in meta
        assert meta["best_metrics"]["roc_auc"] > 0.70

        # Predict on median/default values to verify pipeline works end-to-end
        row = {}
        for col in meta["feature_columns"]:
            stat = meta["feature_stats"][col]
            row[col] = stat.get("median", stat.get("default"))
        df_in = pd.DataFrame([row], columns=meta["feature_columns"])
        pred = pipe.predict(df_in)
        prob = pipe.predict_proba(df_in)
        assert pred[0] in (0, 1)
        assert 0.0 <= prob[0][1] <= 1.0

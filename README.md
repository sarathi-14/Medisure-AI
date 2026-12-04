# MediSure AI – Intelligent Disease Prediction & Health Risk Assessment System

## 1. Project Overview

**MediSure AI** is a full-stack Machine Learning web application that predicts disease likelihood and assesses health risk across three independent clinical modules: **Heart Disease**, **Diabetes**, and **Breast Cancer**. Built with leakage-free Scikit-learn pipelines, XGBoost, SHAP explainability, a FastAPI backend, and a React + Tailwind CSS + Recharts frontend, it demonstrates an end-to-end production-style Machine Learning workflow on CPU-only hardware.

---

## 2. Objectives

- Source and independently audit authentic, publicly available medical datasets.
- Build leakage-free preprocessing pipelines (`ColumnTransformer` + `Pipeline`) fit strictly on stratified training splits.
- Train, tune, and compare 6 supervised classification algorithms per disease using 5-fold Stratified Cross-Validation.
- Select the optimal model per disease using a medically grounded composite score prioritizing Recall (low false-negative rate), ROC-AUC, and F1-Score.
- Deliver real-time predictions with per-patient feature contribution explanations via a modern, responsive healthcare dashboard.

---

## 3. Key Features

- **Three Independent Prediction Modules:** Heart Disease (13 features), Diabetes (8 features), and Breast Cancer (30 features organized into Mean, SE, and Worst sections).
- **Automated Data Quality Audit & EDA:** Missing value, duplicate, implausible-zero, distribution, outlier, and correlation analysis with saved visualizations.
- **Multi-Algorithm Benchmarking:** Logistic Regression, SVM, Decision Tree, Random Forest, XGBoost, and Gradient Boosting.
- **Explainable Predictions:** Per-patient SHAP / linear / model-importance feature contributions alongside risk tiers (`Low`, `Moderate`, `High`).
- **FastAPI REST API:** Strict Pydantic v2 range validation, Swagger docs (`/docs`), CORS support, and sanitized error handling.
- **Modern React Dashboard:** 7 dedicated pages (`Home`, `Dashboard`, `Heart`, `Diabetes`, `Breast Cancer`, `Model Performance`, `About`) with Recharts visualizations and sample presets.

---

## 4. Technologies Used

- **Machine Learning & Data Science:** Python 3.13, Scikit-learn, XGBoost, SHAP, Pandas, NumPy, SciPy, Joblib, Matplotlib, Seaborn
- **Backend:** FastAPI, Uvicorn, Pydantic v2, Pydantic Settings
- **Frontend:** React 18, Vite, React Router, Tailwind CSS v4, Axios, Recharts, Lucide Icons
- **Testing:** Pytest

---

## 5. Dataset Sources & Attribution

| Module | Dataset | Source | Records | Features |
| :--- | :--- | :--- | :---: | :---: |
| Heart Disease | UCI Heart Disease (Cleveland) | UCI ML Repository (ID 45) | 303 | 13 |
| Diabetes | Pima Indians Diabetes | NIDDK / OpenML (ID 37) | 768 | 8 |
| Breast Cancer | Breast Cancer Wisconsin (Diagnostic) | UCI ML Repository (ID 17) | 569 | 30 |

See [docs/dataset_sources.md](docs/dataset_sources.md) for full licensing, URLs, quality audit findings, and data dictionaries.

---

## 6. Machine Learning Workflow

1. **Data Collection & Audit** (`src/data_processing/download_datasets.py`): Downloads raw datasets to `data/raw/` and records missing values, duplicates, and implausible zeros.
2. **Deterministic Structural Cleaning** (`src/data_processing/preprocess_datasets.py`): Converts `?` and biologically implausible Diabetes zeros (`Glucose`, `BloodPressure`, `SkinThickness`, `Insulin`, `BMI`) to `NaN` while preserving `Pregnancies=0`; drops Breast Cancer `id`; binarizes targets; saves to `data/processed/`.
3. **Exploratory Data Analysis** (`src/data_processing/run_eda.py`): Generates missingness, target distribution, histogram, boxplot, and correlation heatmap plots in `outputs/visualizations/`.
4. **Leakage-Free Training & Tuning** (`src/training/train_models.py`): Performs an 80/20 stratified split before fitting median/mode `SimpleImputer`, `OneHotEncoder`, and `StandardScaler` inside Scikit-learn `Pipeline`s using 5-fold Stratified `GridSearchCV`.

---

## 7. Model Comparison Results

| Disease | Selected Best Model | CV ROC-AUC | Test Accuracy | Test Recall | Test F1 | Test ROC-AUC | False Neg. Rate |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Heart Disease** | **Random Forest** | 0.9021 | 90.16% | 96.43% | 90.00% | 95.35% | 3.57% |
| **Diabetes** | **Decision Tree** | 0.7706 | 75.97% | 72.22% | 67.83% | 76.22% | 27.78% |
| **Breast Cancer** | **Logistic Regression** | 0.9958 | 96.49% | 92.86% | 95.12% | 99.60% | 7.14% |

---

## 8. Best Model Selection Rationale

Models are selected using a **Composite Medical Score** (`0.40 * Recall + 0.35 * ROC-AUC + 0.25 * F1-Score`) rather than accuracy alone, because false negatives in disease screening carry high clinical consequences. Detailed per-algorithm tables are in [docs/model_evaluation.md](docs/model_evaluation.md).

---

## 9. Project Folder Structure

```text
MediSure-AI/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── config.py
│   │   ├── routes/
│   │   ├── schemas/
│   │   └── services/
│   ├── models/
│   │   ├── heart/
│   │   ├── diabetes/
│   │   └── breast_cancer/
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
├── data/
│   ├── raw/
│   ├── processed/
│   └── README.md
├── src/
│   ├── data_processing/
│   └── training/
├── outputs/
│   ├── visualizations/
│   ├── reports/
│   └── model_metrics/
├── tests/
├── docs/
├── requirements.txt
└── README.md
```

---

## 10. Installation & Execution Instructions

### Prerequisites
- Python 3.11+ (tested on Python 3.13.12, Windows 11 CPU)
- Node.js 20+ & npm

### 1. Python Environment & ML Pipeline
```powershell
python -m venv venv
.\venv\Scripts\pip.exe install -r requirements.txt

# Optional: Re-run dataset download, preprocessing, EDA, and model training
.\venv\Scripts\python.exe src/data_processing/download_datasets.py
.\venv\Scripts\python.exe src/data_processing/preprocess_datasets.py
.\venv\Scripts\python.exe src/data_processing/run_eda.py
.\venv\Scripts\python.exe src/training/train_models.py
```

### 2. Run Backend (FastAPI)
```powershell
.\venv\Scripts\uvicorn.exe app.main:app --app-dir backend --host 127.0.0.1 --port 8000 --reload
```
Swagger API documentation is available at `http://127.0.0.1:8000/docs`.

### 3. Run Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

### 4. Run Automated Tests
```powershell
.\venv\Scripts\pytest.exe -v tests/
```

---

## 11. API Endpoints

- `GET /api/health` — Backend health & loaded model status
- `GET /api/models` — Selected model metadata, feature lists, and top importances
- `GET /api/metrics` — Full 6-algorithm evaluation metrics, ROC curves, and confusion matrices
- `POST /api/predict/heart` — Heart disease risk prediction
- `POST /api/predict/diabetes` — Diabetes risk prediction
- `POST /api/predict/breast-cancer` — Breast cancer risk prediction

---

## 12. Limitations & Future Enhancements

- **Limitations:** Trained on relatively small historical public cohorts (303–768 samples); population demographics may not generalize universally.
- **Future Enhancements:** External clinical validation cohorts, probability calibration curves (isotonic/Platt scaling), and Dockerized deployment.

---

## 13. Medical Disclaimer

> **This application is an educational Machine Learning project. Predictions are based on publicly available datasets and must not be used as a substitute for professional medical diagnosis, treatment, or advice. Consult a qualified healthcare professional for medical decisions.**

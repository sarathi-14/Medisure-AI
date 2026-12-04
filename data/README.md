# MediSure AI – Datasets Directory

This directory separates **original raw datasets** (`data/raw/`) from **cleaned, preprocessed datasets** (`data/processed/`).

## Folder Layout

- `raw/` — Unmodified original datasets downloaded directly from official/reputable repositories (UCI ML Repository & NIDDK/OpenML).
- `processed/` — Cleaned datasets produced by `src/data_processing/preprocess_datasets.py` (with implausible values flagged/handled, binary targets standardized, and audit reports generated).

## Dataset Sources

1. **Heart Disease (Cleveland)**: UCI Machine Learning Repository (ID 45) — `processed.cleveland.data`
2. **Pima Indians Diabetes**: National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) — `pima-indians-diabetes.data.csv`
3. **Breast Cancer Wisconsin (Diagnostic)**: UCI Machine Learning Repository (ID 17) — `wdbc.data`

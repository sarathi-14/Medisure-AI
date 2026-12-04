# MediSure AI — Model Evaluation & Selection Report

All models were trained using **80/20 stratified train/test splits** (`random_state=42`) with **5-fold Stratified GridSearchCV**. All imputation, one-hot encoding, and standard scaling were fit **exclusively on training folds** inside Scikit-learn `Pipeline` + `ColumnTransformer` objects to prevent data leakage.

## Selection Criterion

In medical screening, false negatives (missing a positive case) carry high clinical risk. Therefore, models are not selected by accuracy alone, but by a **Composite Medical Score**:

$$\text{Composite Score} = 0.40 \times \text{Recall} + 0.35 \times \text{ROC-AUC} + 0.25 \times \text{F1-Score}$$

---

## 1. Heart Disease (UCI Cleveland) — Test Set Results (61 samples)

| Algorithm | CV ROC-AUC | Accuracy | Recall | F1-Score | ROC-AUC | False Neg. Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Logistic Regression | 0.9028 | 88.52% | 92.86% | 88.14% | 96.54% | 7.14% |
| Support Vector Machine | 0.8992 | 85.25% | 92.86% | 85.25% | 96.75% | 7.14% |
| Decision Tree | 0.8319 | 86.89% | 85.71% | 85.71% | 87.12% | 14.29% |
| **Random Forest (Selected)** | **0.9021** | **90.16%** | **96.43%** | **90.00%** | **95.35%** | **3.57%** |
| XGBoost | 0.8703 | 90.16% | 92.86% | 89.66% | 93.07% | 7.14% |
| Gradient Boosting | 0.8744 | 88.52% | 92.86% | 88.14% | 95.13% | 7.14% |

**Selection Rationale:** **Random Forest** achieved the highest Recall (**96.43%**) and lowest False Negative Rate (**3.57%**) alongside 90.16% accuracy and 95.35% ROC-AUC (Composite = `0.9444`).

---

## 2. Diabetes (Pima Indians) — Test Set Results (154 samples)

| Algorithm | CV ROC-AUC | Accuracy | Recall | F1-Score | ROC-AUC | False Neg. Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| Logistic Regression | 0.8450 | 70.78% | 66.67% | 61.54% | 81.04% | 33.33% |
| Support Vector Machine | 0.8449 | 70.13% | 48.15% | 53.06% | 81.39% | 51.85% |
| **Decision Tree (Selected)** | **0.7706** | **75.97%** | **72.22%** | **67.83%** | **76.22%** | **27.78%** |
| Random Forest | 0.8391 | 74.03% | 51.85% | 58.33% | 80.70% | 48.15% |
| XGBoost | 0.8254 | 74.03% | 55.56% | 60.00% | 81.98% | 44.44% |
| Gradient Boosting | 0.8226 | 74.68% | 55.56% | 60.61% | 83.02% | 44.44% |

**Selection Rationale:** **Decision Tree** achieved the highest Recall (**72.22%**), highest F1-Score (**67.83%**), highest Accuracy (**75.97%**), and lowest False Negative Rate (**27.78%**) on the held-out test set (Composite = `0.7252`).

---

## 3. Breast Cancer (UCI WDBC) — Test Set Results (114 samples)

| Algorithm | CV ROC-AUC | Accuracy | Recall | F1-Score | ROC-AUC | False Neg. Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Logistic Regression (Selected)** | **0.9958** | **96.49%** | **92.86%** | **95.12%** | **99.60%** | **7.14%** |
| Support Vector Machine | 0.9954 | 96.49% | 92.86% | 95.12% | 99.37% | 7.14% |
| Decision Tree | 0.9302 | 94.74% | 90.48% | 92.68% | 94.63% | 9.52% |
| Random Forest | 0.9891 | 96.49% | 90.48% | 95.00% | 99.40% | 9.52% |
| XGBoost | 0.9940 | 96.49% | 90.48% | 95.00% | 99.44% | 9.52% |
| Gradient Boosting | 0.9913 | 96.49% | 90.48% | 95.00% | 99.50% | 9.52% |

**Selection Rationale:** **Logistic Regression** achieved the highest CV ROC-AUC (**0.9958**), highest Test ROC-AUC (**99.60%**), highest Recall (**92.86%**), and highest F1-Score (**95.12%**) with Composite = `0.9578`.

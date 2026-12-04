# MediSure AI — Dataset Sources, Quality Audit & Data Dictionary

All datasets used in MediSure AI are **authentic, publicly available medical research datasets** downloaded directly from official/reputable repositories. No synthetic or fabricated patient records are used.

---

## 1. Heart Disease Dataset (UCI Cleveland)

- **Source:** UCI Machine Learning Repository (ID 45)
- **URL:** `https://archive.ics.uci.edu/ml/machine-learning-databases/heart-disease/processed.cleveland.data`
- **License:** CC BY 4.0
- **Attribution:** Detrano, R., Janosi, A., Steinbrunn, W., Pfisterer, M., Schmid, J., Sandhu, S., Guppy, K., Lee, S., & Froelicher, V. (1988). Cleveland Clinic Foundation / UCI ML Repository.
- **Size:** 303 rows, 14 columns (13 features + `target`).
- **Quality Audit Findings:**
  - Missing values (`?`): `ca` (4 missing), `thal` (2 missing) — 6 total cells.
  - Duplicate rows: 0.
  - Target distribution (raw): `0` (164), `1` (55), `2` (36), `3` (35), `4` (13).
  - Binarized target: `0` = No Heart Disease (164, 54.1%), `1` = Heart Disease Present (139, 45.9%).

### Data Dictionary (Heart Disease)
| Feature | Type | Description |
| :--- | :--- | :--- |
| `age` | Numeric | Age in years |
| `sex` | Categorical | 1 = Male, 0 = Female |
| `cp` | Categorical | Chest pain type (1=Typical angina, 2=Atypical, 3=Non-anginal, 4=Asymptomatic) |
| `trestbps` | Numeric | Resting blood pressure (mm Hg) |
| `chol` | Numeric | Serum cholesterol (mg/dl) |
| `fbs` | Categorical | Fasting blood sugar > 120 mg/dl (1 = True, 0 = False) |
| `restecg` | Categorical | Resting ECG (0=Normal, 1=ST-T abnormality, 2=LVH) |
| `thalach` | Numeric | Maximum heart rate achieved (bpm) |
| `exang` | Categorical | Exercise-induced angina (1 = Yes, 0 = No) |
| `oldpeak` | Numeric | ST depression induced by exercise relative to rest |
| `slope` | Categorical | Slope of peak exercise ST segment (1=Upsloping, 2=Flat, 3=Downsloping) |
| `ca` | Categorical | Number of major vessels colored by fluoroscopy (0–3) |
| `thal` | Categorical | Thalassemia (3=Normal, 6=Fixed defect, 7=Reversible defect) |

---

## 2. Pima Indians Diabetes Dataset

- **Source:** National Institute of Diabetes and Digestive and Kidney Diseases (NIDDK) / OpenML ID 37
- **URL:** `https://raw.githubusercontent.com/jbrownlee/Datasets/master/pima-indians-diabetes.data.csv`
- **License:** Public Domain / CC0
- **Attribution:** Smith, J.W., Everhart, J.E., Dickson, W.C., Knowler, W.C., & Johannes, R.S. (1988).
- **Size:** 768 rows, 9 columns (8 features + `Outcome`).
- **Quality Audit Findings:**
  - Explicit `NaN`s: 0. Duplicate rows: 0.
  - **Biologically implausible zero values** converted to `NaN` (imputed inside training pipeline only):
    - `Glucose`: 5 zeros
    - `BloodPressure`: 35 zeros
    - `SkinThickness`: 227 zeros
    - `Insulin`: 374 zeros
    - `BMI`: 11 zeros
  - `Pregnancies = 0` is biologically valid and **preserved**.
  - Target distribution: `0` = No Diabetes (500, 65.1%), `1` = Diabetes (268, 34.9%).

---

## 3. Breast Cancer Wisconsin (Diagnostic) Dataset

- **Source:** UCI Machine Learning Repository (ID 17)
- **URL:** `https://archive.ics.uci.edu/ml/machine-learning-databases/breast-cancer-wisconsin/wdbc.data`
- **License:** CC BY 4.0
- **Attribution:** Wolberg, W., Mangasarian, O., Street, N., & Street, W. (1995). Breast Cancer Wisconsin (Diagnostic).
- **Size:** 569 rows, 32 raw columns (`id`, `diagnosis`, 30 numeric features).
- **Quality Audit Findings:**
  - Missing values: 0. Duplicate rows: 0.
  - Non-predictive `id` column dropped before modeling (30 features retained).
  - Target distribution: `B` / `0` = Benign (357, 62.7%), `M` / `1` = Malignant (212, 37.3%).

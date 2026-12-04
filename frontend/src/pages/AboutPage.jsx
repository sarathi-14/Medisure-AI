import DisclaimerBanner from '../components/DisclaimerBanner'
import { Database, Cpu, ShieldCheck, Layers } from 'lucide-react'

const datasets = [
  {
    name: 'UCI Heart Disease (Cleveland)',
    rows: '303 patient records, 13 clinical features',
    source: 'UCI Machine Learning Repository (ID 45)',
    notes: 'Missing values in ca (4) and thal (2) imputed strictly inside training pipelines; multi-class target binarized (0 vs 1-4).',
  },
  {
    name: 'Pima Indians Diabetes Dataset',
    rows: '768 female patient records, 8 medical features',
    source: 'NIDDK / OpenML (ID 37)',
    notes: 'Biologically implausible zeros in Glucose, BloodPressure, SkinThickness, Insulin, and BMI converted to NaN and median-imputed; Pregnancies=0 preserved.',
  },
  {
    name: 'UCI Breast Cancer Wisconsin (Diagnostic)',
    rows: '569 FNA biopsy records, 30 numeric features',
    source: 'UCI Machine Learning Repository (ID 17)',
    notes: 'Patient ID removed prior to modeling; Mean, Standard Error, and Worst cell nuclei measurements standardized.',
  },
]

const stack = [
  'Python 3.13', 'Scikit-learn Pipelines', 'XGBoost', 'SHAP Explainability',
  'Pandas & NumPy', 'Matplotlib & Seaborn', 'FastAPI & Pydantic', 'React.js + Vite',
  'Tailwind CSS', 'Recharts', 'Pytest', 'Joblib Serialization',
]

export default function AboutPage() {
  return (
    <div className="space-y-8 animate-fade-up max-w-5xl mx-auto">
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900">About MediSure AI</h1>
        <p className="text-slate-600 text-base leading-relaxed">
          MediSure AI is an end-to-end supervised Machine Learning healthcare analytics platform designed to
          demonstrate rigorous data auditing, leakage-free preprocessing, multi-model evaluation, and explainable
          real-time inference.
        </p>
      </div>

      <section className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Database className="h-5 w-5 text-sky-600" />
          Verified Public Datasets
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {datasets.map((d) => (
            <div key={d.name} className="rounded-xl bg-slate-50 border border-slate-100 p-4 space-y-2">
              <h3 className="font-bold text-slate-900 text-sm">{d.name}</h3>
              <p className="text-xs font-semibold text-sky-700">{d.rows}</p>
              <p className="text-xs text-slate-500">Source: {d.source}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{d.notes}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Layers className="h-5 w-5 text-sky-600" />
          Machine Learning Workflow
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 text-sm text-slate-700">
          <li className="rounded-xl bg-sky-50/50 p-3.5 border border-sky-100">
            <strong>1. Stratified Splitting:</strong> 80/20 train/test split performed before any statistical imputation or scaling to eliminate data leakage.
          </li>
          <li className="rounded-xl bg-sky-50/50 p-3.5 border border-sky-100">
            <strong>2. Scikit-learn Pipelines:</strong> ColumnTransformer applies identical median/mode imputation, One-Hot Encoding, and StandardScaler at training and inference time.
          </li>
          <li className="rounded-xl bg-sky-50/50 p-3.5 border border-sky-100">
            <strong>3. 6-Algorithm Benchmarking:</strong> Logistic Regression, SVM, Decision Tree, Random Forest, XGBoost, and Gradient Boosting tuned with 5-fold Stratified GridSearchCV.
          </li>
          <li className="rounded-xl bg-sky-50/50 p-3.5 border border-sky-100">
            <strong>4. Medical Selection Criterion:</strong> Best model per disease selected via composite score (40% Recall + 35% ROC-AUC + 25% F1) to minimize false negatives.
          </li>
        </ul>
      </section>

      <section className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Cpu className="h-5 w-5 text-sky-600" />
          Technology Stack
        </h2>
        <div className="flex flex-wrap gap-2">
          {stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-sky-200 bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-sky-800"
            >
              {tech}
            </span>
          ))}
        </div>
      </section>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <ShieldCheck className="h-4 w-4 text-sky-600" />
        <span>CPU-compatible execution designed for Windows 11 and cross-platform deployment.</span>
      </div>

      <DisclaimerBanner />
    </div>
  )
}

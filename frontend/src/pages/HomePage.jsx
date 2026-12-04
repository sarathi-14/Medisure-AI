import { Link } from 'react-router-dom'
import {
  HeartPulse,
  Droplets,
  Microscope,
  ArrowRight,
  ShieldCheck,
  Database,
  BrainCircuit,
  BarChart3,
} from 'lucide-react'
import DisclaimerBanner from '../components/DisclaimerBanner'

const modules = [
  {
    title: 'Heart Disease Prediction',
    description:
      'Evaluates 13 cardiovascular clinical indicators including blood pressure, cholesterol, ECG, and ST depression using UCI Cleveland data.',
    to: '/predict/heart',
    icon: HeartPulse,
    accent: 'from-sky-600 to-blue-600',
    badge: 'UCI Cleveland (303 records)',
  },
  {
    title: 'Diabetes Risk Assessment',
    description:
      'Analyzes 8 metabolic and demographic measurements including plasma glucose, BMI, insulin, and pedigree score.',
    to: '/predict/diabetes',
    icon: Droplets,
    accent: 'from-cyan-600 to-sky-600',
    badge: 'Pima Indians (768 records)',
  },
  {
    title: 'Breast Cancer Screening',
    description:
      'Assesses 30 cell nuclei morphometric measurements (mean, standard error, and worst values) from digitized FNA images.',
    to: '/predict/breast-cancer',
    icon: Microscope,
    accent: 'from-indigo-600 to-sky-600',
    badge: 'UCI WDBC (569 records)',
  },
]

const workflowSteps = [
  {
    step: '01',
    title: 'Enter Clinical Parameters',
    desc: 'Structured, range-validated forms capture the exact features expected by each trained model.',
    icon: Database,
  },
  {
    step: '02',
    title: 'Leakage-Free ML Pipeline',
    desc: 'FastAPI applies the exact training-time imputation, encoding, and scaling transformations via Scikit-learn.',
    icon: BrainCircuit,
  },
  {
    step: '03',
    title: 'Explainable Risk Output',
    desc: 'Receive predicted likelihood, risk tier, and top contributing features powered by SHAP & model importances.',
    icon: BarChart3,
  },
]

export default function HomePage() {
  return (
    <div className="space-y-14 animate-fade-up">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-sky-950 to-slate-900 px-6 py-14 sm:px-12 sm:py-18 text-white shadow-lg">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-sky-500/20 border border-sky-400/30 px-3.5 py-1 text-xs font-semibold text-sky-200">
            <ShieldCheck className="h-4 w-4 text-cyan-300" />
            Supervised Machine Learning &middot; Explainable Health Analytics
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            MediSure <span className="text-cyan-400">AI</span> — Intelligent Disease Prediction &amp; Health Risk Assessment
          </h1>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            An end-to-end clinical Machine Learning platform that evaluates patient health indicators across
            cardiovascular, metabolic, and oncological screening modules using validated UCI &amp; NIDDK datasets.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-sky-400 transition-colors"
            >
              Open Analytics Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/performance"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-800/70 px-5 py-3 text-sm font-semibold text-slate-100 hover:bg-slate-800 transition-colors"
            >
              Compare ML Models
            </Link>
          </div>
        </div>
      </section>

      {/* Three Disease Prediction Modules */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Disease Prediction Modules</h2>
            <p className="text-sm text-slate-600 mt-1">
              Select a module to enter patient measurements and receive an instant, explainable risk assessment.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {modules.map((mod) => {
            const Icon = mod.icon
            return (
              <Link
                key={mod.to}
                to={mod.to}
                className="group flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-6 shadow-xs hover:shadow-md hover:border-sky-300 transition-all"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${mod.accent} text-white shadow-sm`}>
                      <Icon className="h-6 w-6" />
                    </div>
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-[11px] font-semibold text-sky-700">
                      {mod.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-sky-700 transition-colors">
                    {mod.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{mod.description}</p>
                </div>
                <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-sky-600 group-hover:gap-2.5 transition-all">
                  Start Assessment <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* How the System Works */}
      <section className="rounded-2xl border border-sky-100 bg-white p-6 sm:p-8 shadow-xs space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">How MediSure AI Works</h2>
          <p className="text-sm text-slate-600 mt-1">
            Built with strict separation between raw data, training-time preprocessing, and real-time inference.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {workflowSteps.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.step} className="rounded-xl bg-slate-50/80 border border-slate-100 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold tracking-widest text-sky-600">STEP {item.step}</span>
                  <Icon className="h-5 w-5 text-sky-600" />
                </div>
                <h3 className="font-bold text-slate-900">{item.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            )
          })}
        </div>
      </section>

      <DisclaimerBanner />
    </div>
  )
}

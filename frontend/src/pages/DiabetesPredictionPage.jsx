import { useState } from 'react'
import { Droplets, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { medisureApi, extractApiError } from '../services/api'
import PredictionResult from '../components/PredictionResult'

const INITIAL_FORM = {
  Pregnancies: 2,
  Glucose: 115,
  BloodPressure: 72,
  SkinThickness: 28,
  Insulin: 110,
  BMI: 27.5,
  DiabetesPedigreeFunction: 0.42,
  Age: 34,
}

const HIGH_RISK_PRESET = {
  Pregnancies: 6, Glucose: 168, BloodPressure: 74, SkinThickness: 35,
  Insulin: 210, BMI: 36.2, DiabetesPedigreeFunction: 0.85, Age: 52,
}

const LOW_RISK_PRESET = {
  Pregnancies: 1, Glucose: 89, BloodPressure: 66, SkinThickness: 23,
  Insulin: 94, BMI: 23.1, DiabetesPedigreeFunction: 0.167, Age: 24,
}

const FIELD_META = [
  { key: 'Pregnancies', label: 'Pregnancies', hint: 'Count (0–20; 0 is valid)', min: 0, max: 20, step: '1' },
  { key: 'Glucose', label: 'Plasma Glucose (mg/dL)', hint: 'Must be > 20', min: 21, max: 400, step: '1' },
  { key: 'BloodPressure', label: 'Diastolic Blood Pressure (mm Hg)', hint: 'Must be > 20', min: 21, max: 200, step: '1' },
  { key: 'SkinThickness', label: 'Triceps Skin Thickness (mm)', hint: 'Must be > 1', min: 2, max: 110, step: '1' },
  { key: 'Insulin', label: '2-Hour Serum Insulin (mu U/ml)', hint: 'Must be > 1', min: 2, max: 900, step: '1' },
  { key: 'BMI', label: 'Body Mass Index (kg/m²)', hint: 'Must be > 10', min: 10.1, max: 80, step: '0.1' },
  { key: 'DiabetesPedigreeFunction', label: 'Diabetes Pedigree Function', hint: 'Genetic risk score (0.01–3.0)', min: 0.01, max: 3.0, step: '0.001' },
  { key: 'Age', label: 'Age (years)', hint: '18–110 years', min: 18, max: 110, step: '1' },
]

export default function DiabetesPredictionPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value === '' ? '' : Number(value) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    for (const f of FIELD_META) {
      const val = Number(form[f.key])
      if (Number.isNaN(val) || val < f.min || val > f.max) {
        setError(`${f.label} must be between ${f.min} and ${f.max}.`)
        return
      }
    }

    setError('')
    setLoading(true)
    try {
      const res = await medisureApi.predictDiabetes(form)
      setResult(res)
    } catch (err) {
      setError(extractApiError(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-8 animate-fade-up max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-600 text-white shadow-sm">
            <Droplets className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Diabetes Risk Assessment</h1>
            <p className="text-sm text-slate-600">Pima Indians Diabetes Dataset &middot; 8 Metabolic Features</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setForm(LOW_RISK_PRESET); setResult(null); setError('') }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
          >
            <Sparkles className="h-3.5 w-3.5" /> Load Low-Risk Sample
          </button>
          <button
            type="button"
            onClick={() => { setForm(HIGH_RISK_PRESET); setResult(null); setError('') }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <Sparkles className="h-3.5 w-3.5" /> Load High-Risk Sample
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-6">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FIELD_META.map((f) => (
            <label key={f.key} className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700 block">{f.label}</span>
              <input
                type="number"
                required
                min={f.min}
                max={f.max}
                step={f.step}
                value={form[f.key]}
                onChange={(e) => handleChange(f.key, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
              />
              <span className="text-[11px] text-slate-400 block">{f.hint}</span>
            </label>
          ))}
        </div>

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-cyan-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Droplets className="h-4 w-4" />}
            {loading ? 'Analyzing...' : 'Predict Diabetes Risk'}
          </button>
          <button
            type="button"
            onClick={() => { setForm(INITIAL_FORM); setResult(null); setError('') }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </form>

      <PredictionResult result={result} />
    </div>
  )
}

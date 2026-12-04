import { useState } from 'react'
import { HeartPulse, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { medisureApi, extractApiError } from '../services/api'
import PredictionResult from '../components/PredictionResult'

const INITIAL_FORM = {
  age: 54,
  sex: 1,
  cp: 2,
  trestbps: 130,
  chol: 240,
  fbs: 0,
  restecg: 0,
  thalach: 155,
  exang: 0,
  oldpeak: 1.0,
  slope: 1,
  ca: 0,
  thal: 3,
}

const HIGH_RISK_PRESET = {
  age: 63, sex: 1, cp: 4, trestbps: 150, chol: 286, fbs: 0,
  restecg: 2, thalach: 108, exang: 1, oldpeak: 2.5, slope: 2, ca: 3, thal: 7,
}

const LOW_RISK_PRESET = {
  age: 41, sex: 0, cp: 2, trestbps: 118, chol: 195, fbs: 0,
  restecg: 0, thalach: 172, exang: 0, oldpeak: 0.0, slope: 1, ca: 0, thal: 3,
}

export default function HeartPredictionPage() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value === '' ? '' : Number(value) }))
  }

  const validate = () => {
    if (form.age < 18 || form.age > 110) return 'Age must be between 18 and 110 years.'
    if (form.trestbps < 70 || form.trestbps > 250) return 'Resting BP must be between 70 and 250 mm Hg.'
    if (form.chol < 100 || form.chol > 650) return 'Cholesterol must be between 100 and 650 mg/dl.'
    if (form.thalach < 50 || form.thalach > 230) return 'Max heart rate must be between 50 and 230 bpm.'
    if (form.oldpeak < 0 || form.oldpeak > 10) return 'ST depression (oldpeak) must be between 0.0 and 10.0.'
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    const vErr = validate()
    if (vErr) {
      setError(vErr)
      return
    }
    setError('')
    setLoading(true)
    try {
      const res = await medisureApi.predictHeart(form)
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
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-600 text-white shadow-sm">
            <HeartPulse className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Heart Disease Prediction</h1>
            <p className="text-sm text-slate-600">UCI Cleveland Heart Disease Dataset &middot; 13 Clinical Features</p>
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
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <FieldNumber label="Age (years)" value={form.age} min={18} max={110} step="1" onChange={(v) => handleChange('age', v)} />
          <FieldSelect label="Sex" value={form.sex} onChange={(v) => handleChange('sex', v)} options={[
            { value: 1, label: 'Male (1)' },
            { value: 0, label: 'Female (0)' },
          ]} />
          <FieldSelect label="Chest Pain Type (cp)" value={form.cp} onChange={(v) => handleChange('cp', v)} options={[
            { value: 1, label: '1 - Typical Angina' },
            { value: 2, label: '2 - Atypical Angina' },
            { value: 3, label: '3 - Non-anginal Pain' },
            { value: 4, label: '4 - Asymptomatic' },
          ]} />
          <FieldNumber label="Resting Blood Pressure (mm Hg)" value={form.trestbps} min={70} max={250} step="1" onChange={(v) => handleChange('trestbps', v)} />
          <FieldNumber label="Serum Cholesterol (mg/dl)" value={form.chol} min={100} max={650} step="1" onChange={(v) => handleChange('chol', v)} />
          <FieldSelect label="Fasting Blood Sugar > 120 mg/dl" value={form.fbs} onChange={(v) => handleChange('fbs', v)} options={[
            { value: 0, label: 'False (0)' },
            { value: 1, label: 'True (1)' },
          ]} />
          <FieldSelect label="Resting ECG (restecg)" value={form.restecg} onChange={(v) => handleChange('restecg', v)} options={[
            { value: 0, label: '0 - Normal' },
            { value: 1, label: '1 - ST-T Wave Abnormality' },
            { value: 2, label: '2 - Left Ventricular Hypertrophy' },
          ]} />
          <FieldNumber label="Max Heart Rate (thalach)" value={form.thalach} min={50} max={230} step="1" onChange={(v) => handleChange('thalach', v)} />
          <FieldSelect label="Exercise-Induced Angina (exang)" value={form.exang} onChange={(v) => handleChange('exang', v)} options={[
            { value: 0, label: 'No (0)' },
            { value: 1, label: 'Yes (1)' },
          ]} />
          <FieldNumber label="ST Depression (oldpeak)" value={form.oldpeak} min={0} max={10} step="0.1" onChange={(v) => handleChange('oldpeak', v)} />
          <FieldSelect label="ST Slope (slope)" value={form.slope} onChange={(v) => handleChange('slope', v)} options={[
            { value: 1, label: '1 - Upsloping' },
            { value: 2, label: '2 - Flat' },
            { value: 3, label: '3 - Downsloping' },
          ]} />
          <FieldSelect label="Major Vessels (ca, 0-3)" value={form.ca} onChange={(v) => handleChange('ca', v)} options={[
            { value: 0, label: '0 Vessels' },
            { value: 1, label: '1 Vessel' },
            { value: 2, label: '2 Vessels' },
            { value: 3, label: '3 Vessels' },
          ]} />
          <FieldSelect label="Thalassemia (thal)" value={form.thal} onChange={(v) => handleChange('thal', v)} options={[
            { value: 3, label: '3 - Normal' },
            { value: 6, label: '6 - Fixed Defect' },
            { value: 7, label: '7 - Reversible Defect' },
          ]} />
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
            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-sky-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <HeartPulse className="h-4 w-4" />}
            {loading ? 'Analyzing...' : 'Predict Heart Disease Risk'}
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

function FieldNumber({ label, value, min, max, step, onChange }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <input
        type="number"
        required
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
      />
    </label>
  )
}

function FieldSelect({ label, value, options, onChange }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-slate-700">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-500/20"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </label>
  )
}

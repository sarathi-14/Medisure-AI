import { useState } from 'react'
import { Microscope, Loader2, RotateCcw, Sparkles } from 'lucide-react'
import { medisureApi, extractApiError } from '../services/api'
import PredictionResult from '../components/PredictionResult'

const BENIGN_PRESET = {
  radius_mean: 12.05, texture_mean: 14.63, perimeter_mean: 78.04, area_mean: 448.6,
  smoothness_mean: 0.092, compactness_mean: 0.077, concavity_mean: 0.039,
  concave_points_mean: 0.025, symmetry_mean: 0.172, fractal_dimension_mean: 0.061,
  radius_se: 0.28, texture_se: 0.95, perimeter_se: 1.98, area_se: 21.5,
  smoothness_se: 0.006, compactness_se: 0.017, concavity_se: 0.018,
  concave_points_se: 0.008, symmetry_se: 0.018, fractal_dimension_se: 0.003,
  radius_worst: 13.38, texture_worst: 19.26, perimeter_worst: 86.4, area_worst: 546.7,
  smoothness_worst: 0.123, compactness_worst: 0.175, concavity_worst: 0.132,
  concave_points_worst: 0.069, symmetry_worst: 0.272, fractal_dimension_worst: 0.078,
}

const MALIGNANT_PRESET = {
  radius_mean: 17.99, texture_mean: 10.38, perimeter_mean: 122.8, area_mean: 1001.0,
  smoothness_mean: 0.1184, compactness_mean: 0.2776, concavity_mean: 0.3001,
  concave_points_mean: 0.1471, symmetry_mean: 0.2419, fractal_dimension_mean: 0.0787,
  radius_se: 1.095, texture_se: 0.9053, perimeter_se: 8.589, area_se: 153.4,
  smoothness_se: 0.0064, compactness_se: 0.0490, concavity_se: 0.0537,
  concave_points_se: 0.0159, symmetry_se: 0.0300, fractal_dimension_se: 0.0062,
  radius_worst: 25.38, texture_worst: 17.33, perimeter_worst: 184.6, area_worst: 2019.0,
  smoothness_worst: 0.1622, compactness_worst: 0.6656, concavity_worst: 0.7119,
  concave_points_worst: 0.2654, symmetry_worst: 0.4601, fractal_dimension_worst: 0.1189,
}

const BASE_FEATURES = [
  { key: 'radius', label: 'Radius', desc: 'Mean distance from center to perimeter' },
  { key: 'texture', label: 'Texture', desc: 'Standard deviation of gray-scale values' },
  { key: 'perimeter', label: 'Perimeter', desc: 'Boundary length of cell nucleus' },
  { key: 'area', label: 'Area', desc: 'Cross-sectional area of cell nucleus' },
  { key: 'smoothness', label: 'Smoothness', desc: 'Local variation in radius lengths' },
  { key: 'compactness', label: 'Compactness', desc: 'Perimeter² / Area - 1.0' },
  { key: 'concavity', label: 'Concavity', desc: 'Severity of concave contour portions' },
  { key: 'concave_points', label: 'Concave Points', desc: 'Number of concave contour portions' },
  { key: 'symmetry', label: 'Symmetry', desc: 'Nuclear symmetry measurement' },
  { key: 'fractal_dimension', label: 'Fractal Dimension', desc: 'Coastline approximation - 1' },
]

const SECTIONS = [
  { suffix: 'mean', title: '1. Mean Measurements', subtitle: 'Average values across all cell nuclei in the sample' },
  { suffix: 'se', title: '2. Standard Error (SE) Measurements', subtitle: 'Variability / standard error of each feature' },
  { suffix: 'worst', title: '3. Worst (Largest) Measurements', subtitle: 'Mean of the three largest values observed' },
]

export default function BreastCancerPredictionPage() {
  const [form, setForm] = useState(BENIGN_PRESET)
  const [activeTab, setActiveTab] = useState('mean')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const handleChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value === '' ? '' : Number(value) }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return

    for (const [k, v] of Object.entries(form)) {
      if (v === '' || Number.isNaN(Number(v)) || Number(v) < 0) {
        setError(`Invalid non-negative value required for ${k}.`)
        return
      }
    }

    setError('')
    setLoading(true)
    try {
      const res = await medisureApi.predictBreastCancer(form)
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
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm">
            <Microscope className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Breast Cancer Screening</h1>
            <p className="text-sm text-slate-600">UCI Breast Cancer Wisconsin (Diagnostic) &middot; 30 Cell Nuclei Features</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => { setForm(BENIGN_PRESET); setResult(null); setError('') }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-semibold text-sky-700 hover:bg-sky-50"
          >
            <Sparkles className="h-3.5 w-3.5" /> Load Benign Sample
          </button>
          <button
            type="button"
            onClick={() => { setForm(MALIGNANT_PRESET); setResult(null); setError('') }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
          >
            <Sparkles className="h-3.5 w-3.5" /> Load Malignant Sample
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-6">
        <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
          {SECTIONS.map((sec) => (
            <button
              key={sec.suffix}
              type="button"
              onClick={() => setActiveTab(sec.suffix)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                activeTab === sec.suffix
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>

        {SECTIONS.map((sec) => {
          const isVisible = activeTab === sec.suffix
          return (
            <div key={sec.suffix} className={isVisible ? 'space-y-4' : 'hidden'}>
              <div>
                <h2 className="text-lg font-bold text-slate-900">{sec.title}</h2>
                <p className="text-xs text-slate-500">{sec.subtitle}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {BASE_FEATURES.map((feat) => {
                  const fullKey = `${feat.key}_${sec.suffix}`
                  return (
                    <label key={fullKey} className="block space-y-1">
                      <span className="text-xs font-semibold text-slate-700 block">
                        {feat.label} ({sec.suffix})
                      </span>
                      <input
                        type="number"
                        required
                        min="0"
                        step="any"
                        value={form[fullKey]}
                        onChange={(e) => handleChange(fullKey, e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <span className="text-[10px] text-slate-400 block leading-tight">{feat.desc}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}

        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Microscope className="h-4 w-4" />}
              {loading ? 'Analyzing...' : 'Predict Breast Cancer Risk'}
            </button>
            <button
              type="button"
              onClick={() => { setForm(BENIGN_PRESET); setResult(null); setError('') }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
          <span className="text-xs text-slate-500">All 30 features across Mean, SE, and Worst are submitted.</span>
        </div>
      </form>

      <PredictionResult result={result} />
    </div>
  )
}

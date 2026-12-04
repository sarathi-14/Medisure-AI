import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { Activity, ArrowRight, CheckCircle2, Database, Layers, AlertCircle } from 'lucide-react'
import { medisureApi, extractApiError } from '../services/api'
import DisclaimerBanner from '../components/DisclaimerBanner'

const DISEASE_ROUTES = {
  heart: '/predict/heart',
  diabetes: '/predict/diabetes',
  breast_cancer: '/predict/breast-cancer',
}

export default function DashboardPage() {
  const [health, setHealth] = useState(null)
  const [models, setModels] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const [h, m] = await Promise.all([medisureApi.getHealth(), medisureApi.getModels()])
        if (active) {
          setHealth(h)
          setModels(m)
        }
      } catch (err) {
        if (active) setError(extractApiError(err))
      } finally {
        if (active) setLoading(false)
      }
    }
    load()
    return () => { active = false }
  }, [])

  const chartData = models
    ? Object.entries(models).map(([key, info]) => ({
        name: info.display_name,
        Accuracy: Math.round(info.best_metrics.accuracy * 1000) / 10,
        Recall: Math.round(info.best_metrics.recall * 1000) / 10,
        'F1-Score': Math.round(info.best_metrics.f1_score * 1000) / 10,
        'ROC-AUC': Math.round(info.best_metrics.roc_auc * 1000) / 10,
      }))
    : []

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Clinical Analytics Dashboard</h1>
          <p className="text-sm text-slate-600 mt-1">
            Live overview of trained disease prediction models, dataset statistics, and validation metrics.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-xl border border-sky-100 bg-white px-4 py-2.5 text-sm shadow-xs">
          {health?.status === 'healthy' ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span className="font-semibold text-emerald-700">API Connected ({health.models_loaded.length}/3 Models)</span>
            </>
          ) : error ? (
            <>
              <AlertCircle className="h-4 w-4 text-rose-600" />
              <span className="font-semibold text-rose-700">Backend Offline</span>
            </>
          ) : (
            <span className="text-slate-500">Checking backend...</span>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-52 rounded-2xl bg-white border border-slate-100 animate-pulse p-6" />
          ))}
        </div>
      ) : models ? (
        <>
          <div className="grid gap-6 md:grid-cols-3">
            {Object.entries(models).map(([key, info]) => (
              <div key={key} className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs flex flex-col justify-between space-y-5">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-sky-600">
                      {info.selected_model}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      {info.feature_count} features
                    </span>
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">{info.display_name}</h2>
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl bg-sky-50/70 p-3">
                      <p className="text-[11px] font-medium text-slate-500">Test Recall</p>
                      <p className="text-lg font-extrabold text-sky-800">
                        {(info.best_metrics.recall * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="rounded-xl bg-cyan-50/70 p-3">
                      <p className="text-[11px] font-medium text-slate-500">ROC-AUC</p>
                      <p className="text-lg font-extrabold text-cyan-800">
                        {(info.best_metrics.roc_auc * 100).toFixed(1)}%
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Database className="h-3.5 w-3.5" /> {info.dataset_rows} samples
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" /> F1: {(info.best_metrics.f1_score * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <Link
                  to={DISEASE_ROUTES[key]}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 transition-colors"
                >
                  Run Prediction <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Activity className="h-5 w-5 text-sky-600" />
                  Selected Model Performance Across Modules (%)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Evaluated on held-out 20% stratified test sets.
                </p>
              </div>
              <Link to="/performance" className="text-sm font-semibold text-sky-600 hover:underline">
                Full Comparison &rarr;
              </Link>
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="Accuracy" fill="#0284c7" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Recall" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="F1-Score" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ROC-AUC" fill="#0f172a" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : null}

      <DisclaimerBanner />
    </div>
  )
}

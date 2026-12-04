import { useEffect, useState } from 'react'
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts'
import { Award, BarChart3 } from 'lucide-react'
import { medisureApi, extractApiError } from '../services/api'
import DisclaimerBanner from '../components/DisclaimerBanner'

const DISEASE_TABS = [
  { key: 'heart', label: 'Heart Disease' },
  { key: 'diabetes', label: 'Diabetes' },
  { key: 'breast_cancer', label: 'Breast Cancer' },
]

const LINE_COLORS = ['#0284c7', '#06b6d4', '#f59e0b', '#10b981', '#8b5cf6', '#ef4444']

export default function ModelPerformancePage() {
  const [metricsData, setMetricsData] = useState(null)
  const [activeKey, setActiveKey] = useState('heart')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    medisureApi
      .getMetrics()
      .then((data) => {
        if (active) setMetricsData(data)
      })
      .catch((err) => {
        if (active) setError(extractApiError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  const current = metricsData?.[activeKey]
  const bestModelEntry = current?.models?.find((m) => m.model === current.selected_model)
  const cm = bestModelEntry?.confusion_matrix

  const barData = current?.models?.map((m) => ({
    name: m.model.replace('Support Vector Machine', 'SVM').replace('Logistic Regression', 'LogReg'),
    Accuracy: Math.round(m.accuracy * 1000) / 10,
    Recall: Math.round(m.recall * 1000) / 10,
    'F1-Score': Math.round(m.f1_score * 1000) / 10,
    'ROC-AUC': Math.round(m.roc_auc * 1000) / 10,
  })) || []

  // Build unified ROC points array for Recharts
  const rocSeries = []
  if (current?.curves) {
    const modelNames = Object.keys(current.curves)
    const maxLen = Math.max(...modelNames.map((n) => current.curves[n].fpr.length))
    for (let i = 0; i < maxLen; i++) {
      const point = { idx: i }
      for (const name of modelNames) {
        const c = current.curves[name]
        const k = Math.min(i, c.fpr.length - 1)
        point[`${name}_fpr`] = c.fpr[k]
        point[name] = c.tpr[k]
      }
      rocSeries.push(point)
    }
  }

  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 flex items-center gap-2.5">
            <BarChart3 className="h-7 w-7 text-sky-600" />
            Model Performance &amp; Comparison
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Stratified 5-fold cross-validation &amp; held-out test set evaluation across 6 classification algorithms.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {DISEASE_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveKey(tab.key)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
                activeKey === tab.key
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-white border border-sky-100 text-slate-700 hover:bg-sky-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>
      )}

      {loading ? (
        <div className="h-64 rounded-2xl bg-white border border-slate-100 animate-pulse" />
      ) : current ? (
        <>
          {/* Selected Model Banner */}
          <div className="rounded-2xl border border-sky-200 bg-gradient-to-r from-sky-50 to-cyan-50 p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-600 text-white">
                <Award className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                  Selected Best Model ({current.display_name})
                </p>
                <h2 className="text-xl font-extrabold text-slate-900">{current.selected_model}</h2>
              </div>
            </div>
            <p className="text-xs text-slate-600 max-w-md">{current.selection_criterion}</p>
          </div>

          {/* Comparison Table */}
          <div className="rounded-2xl border border-sky-100 bg-white shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-600 border-b border-slate-100">
                  <tr>
                    <th className="px-5 py-3.5">Algorithm</th>
                    <th className="px-4 py-3.5">CV ROC-AUC</th>
                    <th className="px-4 py-3.5">Accuracy</th>
                    <th className="px-4 py-3.5">Precision</th>
                    <th className="px-4 py-3.5">Recall</th>
                    <th className="px-4 py-3.5">F1-Score</th>
                    <th className="px-4 py-3.5">ROC-AUC</th>
                    <th className="px-4 py-3.5">False Neg. Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {current.models.map((m) => {
                    const isBest = m.model === current.selected_model
                    return (
                      <tr key={m.model} className={isBest ? 'bg-sky-50/70 font-semibold' : 'hover:bg-slate-50/70'}>
                        <td className="px-5 py-3.5 text-slate-900 flex items-center gap-2">
                          {m.model}
                          {isBest && (
                            <span className="rounded-full bg-sky-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              SELECTED
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3.5">{(m.cv_roc_auc * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5">{(m.accuracy * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5">{(m.precision * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5 text-sky-700 font-bold">{(m.recall * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5">{(m.f1_score * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5">{(m.roc_auc * 100).toFixed(2)}%</td>
                        <td className="px-4 py-3.5 text-rose-600">{(m.false_negative_rate * 100).toFixed(2)}%</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">Evaluation Metrics Comparison (%)</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="Accuracy" fill="#0284c7" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="Recall" fill="#06b6d4" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="F1-Score" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="ROC-AUC" fill="#0f172a" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">ROC Curve Comparison (True Positive Rate)</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rocSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="idx" hide />
                    <YAxis domain={[0, 1]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    {Object.keys(current.curves).map((name, i) => (
                      <Line
                        key={name}
                        type="monotone"
                        dataKey={name}
                        stroke={LINE_COLORS[i % LINE_COLORS.length]}
                        strokeWidth={name === current.selected_model ? 3 : 1.5}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Confusion Matrix & Feature Importance */}
          <div className="grid gap-6 lg:grid-cols-2">
            {cm && (
              <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-4">
                <h3 className="text-base font-bold text-slate-900">
                  Confusion Matrix — {current.selected_model} (Test Set: {current.test_rows} samples)
                </h3>
                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4">
                    <p className="text-xs font-semibold text-emerald-700">True Negative (TN)</p>
                    <p className="text-2xl font-extrabold text-emerald-900 mt-1">{cm[0][0]}</p>
                  </div>
                  <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
                    <p className="text-xs font-semibold text-amber-700">False Positive (FP)</p>
                    <p className="text-2xl font-extrabold text-amber-900 mt-1">{cm[0][1]}</p>
                  </div>
                  <div className="rounded-xl bg-rose-50 border border-rose-200 p-4">
                    <p className="text-xs font-semibold text-rose-700">False Negative (FN)</p>
                    <p className="text-2xl font-extrabold text-rose-900 mt-1">{cm[1][0]}</p>
                  </div>
                  <div className="rounded-xl bg-sky-50 border border-sky-200 p-4">
                    <p className="text-xs font-semibold text-sky-700">True Positive (TP)</p>
                    <p className="text-2xl font-extrabold text-sky-900 mt-1">{cm[1][1]}</p>
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-sky-100 bg-white p-6 shadow-xs space-y-3">
              <h3 className="text-base font-bold text-slate-900">Top Global Feature Importances</h3>
              <div className="space-y-2.5">
                {current.feature_importance.slice(0, 7).map((item) => (
                  <div key={item.feature} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-700">
                      <span>{item.feature}</span>
                      <span>{(item.importance * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-sky-600"
                        style={{ width: `${Math.min(100, Math.max(3, item.importance * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : null}

      <DisclaimerBanner />
    </div>
  )
}

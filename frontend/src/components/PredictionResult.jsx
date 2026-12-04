import { CheckCircle2, AlertCircle, Cpu, Info } from 'lucide-react'
import DisclaimerBanner from './DisclaimerBanner'

const riskStyles = {
  Low: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    bar: 'bg-emerald-500',
    cardBorder: 'border-emerald-200',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  Moderate: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    bar: 'bg-amber-500',
    cardBorder: 'border-amber-200',
    icon: AlertCircle,
    iconColor: 'text-amber-600',
  },
  High: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    bar: 'bg-rose-500',
    cardBorder: 'border-rose-200',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
}

export default function PredictionResult({ result }) {
  if (!result) return null

  const style = riskStyles[result.risk_level] || riskStyles.Moderate
  const Icon = style.icon
  const pct = Math.round(result.probability * 1000) / 10

  return (
    <div className={`animate-fade-up rounded-2xl border ${style.cardBorder} bg-white p-6 shadow-sm space-y-6`}>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className={`rounded-xl bg-slate-50 p-2.5 ${style.iconColor}`}>
            <Icon className="h-7 w-7" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Assessment Result
            </p>
            <h3 className="text-2xl font-bold text-slate-900 mt-0.5">
              {result.predicted_label}
            </h3>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${style.badge}`}>
            {result.risk_level} Risk Tier
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Cpu className="h-3.5 w-3.5 text-sky-600" />
            Model: <strong className="text-slate-700">{result.model_name}</strong>
          </span>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-sm mb-1.5">
          <span className="font-medium text-slate-700">Estimated Positive-Class Probability</span>
          <span className="font-bold text-slate-900">{pct.toFixed(1)}%</span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${style.bar}`}
            style={{ width: `${Math.min(100, Math.max(2, pct))}%` }}
          />
        </div>
      </div>

      <div className="rounded-xl bg-sky-50/70 border border-sky-100 p-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-sky-600 shrink-0 mt-0.5" />
        <p className="text-sm text-slate-700 leading-relaxed">{result.interpretation}</p>
      </div>

      {result.top_contributing_features?.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-slate-900 mb-3">
            Top Contributing Input Features (Model Explainability)
          </h4>
          <p className="text-xs text-slate-500 mb-3">
            Relative influence on this prediction. Feature importance reflects statistical model behavior, not medical causation.
          </p>
          <div className="space-y-2.5">
            {result.top_contributing_features.map((item) => {
              const barPct = Math.min(100, Math.round(item.importance * 100))
              return (
                <div key={item.feature} className="rounded-lg border border-slate-100 bg-slate-50/60 p-3">
                  <div className="flex items-center justify-between text-xs sm:text-sm mb-1">
                    <span className="font-semibold text-slate-800">
                      {item.feature}{' '}
                      <span className="font-normal text-slate-500">(input: {item.value})</span>
                    </span>
                    <span className="font-medium text-sky-700">
                      {(item.importance * 100).toFixed(1)}% &middot; {item.direction}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div className="h-full rounded-full bg-sky-500" style={{ width: `${Math.max(4, barPct)}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <DisclaimerBanner compact />
    </div>
  )
}

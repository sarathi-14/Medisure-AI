import { AlertTriangle } from 'lucide-react'

export const MEDICAL_DISCLAIMER_TEXT =
  'This application is an educational Machine Learning project. Predictions are based on publicly available datasets and must not be used as a substitute for professional medical diagnosis, treatment, or advice. Consult a qualified healthcare professional for medical decisions.'

export default function DisclaimerBanner({ compact = false }) {
  return (
    <div
      className={`rounded-xl border border-amber-200 bg-amber-50/90 text-amber-900 ${
        compact ? 'px-4 py-3 text-xs' : 'px-5 py-4 text-sm'
      } flex items-start gap-3 shadow-xs`}
      role="note"
      aria-label="Medical Disclaimer"
    >
      <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
      <div>
        <span className="font-semibold">Medical Disclaimer: </span>
        <span>{MEDICAL_DISCLAIMER_TEXT}</span>
      </div>
    </div>
  )
}

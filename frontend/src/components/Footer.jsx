import { Activity } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-sky-100 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-600 text-white">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">MediSure AI</p>
              <p className="text-xs text-slate-500">
                Intelligent Disease Prediction &amp; Health Risk Assessment System
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
            <Link to="/dashboard" className="hover:text-sky-600">Dashboard</Link>
            <Link to="/predict/heart" className="hover:text-sky-600">Heart</Link>
            <Link to="/predict/diabetes" className="hover:text-sky-600">Diabetes</Link>
            <Link to="/predict/breast-cancer" className="hover:text-sky-600">Breast Cancer</Link>
            <Link to="/performance" className="hover:text-sky-600">Model Performance</Link>
            <Link to="/about" className="hover:text-sky-600">About</Link>
          </div>
        </div>
        <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
          Educational Machine Learning project built with Scikit-learn, XGBoost, FastAPI, and React. Not intended for clinical diagnosis.
        </p>
      </div>
    </footer>
  )
}

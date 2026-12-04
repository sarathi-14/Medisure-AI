import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import DashboardPage from './pages/DashboardPage'
import HeartPredictionPage from './pages/HeartPredictionPage'
import DiabetesPredictionPage from './pages/DiabetesPredictionPage'
import BreastCancerPredictionPage from './pages/BreastCancerPredictionPage'
import ModelPerformancePage from './pages/ModelPerformancePage'
import AboutPage from './pages/AboutPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#f4f8fc] text-slate-900">
        <Navbar />
        <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/predict/heart" element={<HeartPredictionPage />} />
            <Route path="/predict/diabetes" element={<DiabetesPredictionPage />} />
            <Route path="/predict/breast-cancer" element={<BreastCancerPredictionPage />} />
            <Route path="/performance" element={<ModelPerformancePage />} />
            <Route path="/about" element={<AboutPage />} />
          </Routes>
        </main>
        <Footer />
      </div>
    </BrowserRouter>
  )
}

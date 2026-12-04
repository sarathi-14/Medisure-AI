import axios from 'axios'

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function extractApiError(error) {
  if (error.response) {
    const detail = error.response.data?.detail
    if (Array.isArray(detail)) {
      return detail
        .map((d) => {
          const field = d.loc ? d.loc.slice(1).join('.') : 'input'
          return `${field}: ${d.msg}`
        })
        .join(' | ')
    }
    if (typeof detail === 'string') {
      return detail
    }
    return `Server returned status ${error.response.status}.`
  }
  if (error.request) {
    return 'Unable to connect to the MediSure AI backend server. Please ensure FastAPI is running.'
  }
  return error.message || 'An unexpected error occurred.'
}

export const medisureApi = {
  getHealth: async () => {
    const res = await apiClient.get('/health')
    return res.data
  },
  getModels: async () => {
    const res = await apiClient.get('/models')
    return res.data
  },
  getMetrics: async () => {
    const res = await apiClient.get('/metrics')
    return res.data
  },
  predictHeart: async (payload) => {
    const res = await apiClient.post('/predict/heart', payload)
    return res.data
  },
  predictDiabetes: async (payload) => {
    const res = await apiClient.post('/predict/diabetes', payload)
    return res.data
  },
  predictBreastCancer: async (payload) => {
    const res = await apiClient.post('/predict/breast-cancer', payload)
    return res.data
  },
}

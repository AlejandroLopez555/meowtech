import axios from 'axios'
import { clearSession, getSession } from '../auth/session'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Adjunta el token SOLO en las peticiones de admin
api.interceptors.request.use((config) => {
  if (config.url?.startsWith('/api/admin')) {
    const session = getSession()
    if (session) {
      config.headers.Authorization = `Bearer ${session.token}`
    }
  }
  return config
})

// Si el servidor rechaza el token en una ruta de admin, cierra la sesión
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url ?? ''
    if (error.response?.status === 401 && url.startsWith('/api/admin')) {
      clearSession()
      window.location.assign('/admin/login')
    }
    return Promise.reject(error)
  },
)

export default api
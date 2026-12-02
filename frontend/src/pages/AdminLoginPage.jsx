import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import AdminIcon from '../admin/AdminIcon'
import logo from '../assets/meowtech-logo.png'
import { useAuth } from '../auth/useAuth'
import { STORE_NAME } from '../config'

export default function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const redirectTo = location.state?.from?.pathname ?? '/admin'

  // Si ya hay sesión, no tiene sentido ver el login
  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)

    setError('')
    setSubmitting(true)
    try {
      await login(form.get('username').trim(), form.get('password'))
      navigate(redirectTo, { replace: true })
    } catch (err) {
      setError(
        err.response?.status === 401
          ? 'Usuario o contraseña incorrectos'
          : 'No se pudo conectar con el servidor',
      )
      setSubmitting(false)
    }
  }

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center bg-page px-4 text-ink">
      <div aria-hidden="true" className="bg-tech pointer-events-none fixed inset-0 -z-10" />

      <form onSubmit={handleSubmit} className="glass glass-strong w-full max-w-sm overflow-hidden rounded-3xl">
        <div className="neon-line" />
        <div className="p-7">
          <img
            src={logo}
            alt={STORE_NAME}
            className="mx-auto h-24 w-24 object-contain drop-shadow-[0_0_16px_rgba(245,154,35,0.35)]"
          />
          <p className="mt-2 text-center font-mono text-xs uppercase tracking-widest text-accent-700">
            <span className="text-accent-500">//</span> acceso de administrador
          </p>

          <label className="mb-1 mt-6 block text-sm font-medium" htmlFor="username">
            Usuario
          </label>
          <input
            id="username"
            name="username"
            autoComplete="username"
            required
            className="field mb-4"
          />

          <label className="mb-1 block text-sm font-medium" htmlFor="password">
            Contraseña
          </label>
          <div className="relative mb-4">
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              className="field pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:text-ink"
            >
              <AdminIcon name={showPassword ? 'eye-off' : 'eye'} />
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
            >
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Entrando...' : 'Entrar'}
          </button>
        </div>
      </form>
    </div>
  )
}
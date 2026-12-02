import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <p className="font-mono text-7xl font-extrabold">
        <span className="mark-orange">404</span>
      </p>
      <p className="mt-3 font-mono text-sm text-accent-700">
        <span className="text-accent-500">//</span> error: página no encontrada
      </p>
      <p className="mt-4 text-muted">Esta dirección no existe o ya no está disponible.</p>
      <Link to="/" className="btn-primary mt-8">
        Volver al inicio
      </Link>
    </div>
  )
}
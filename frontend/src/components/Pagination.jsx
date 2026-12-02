const buttonClass =
  'rounded-lg border border-current/20 px-4 py-2 text-sm hover:border-current/50 disabled:cursor-not-allowed disabled:opacity-40'

export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null

  return (
    <nav className="mt-8 flex items-center justify-center gap-4">
      <button
        disabled={page === 0}
        onClick={() => onChange(page - 1)}
        className={buttonClass}
      >
        ← Anterior
      </button>

      <span className="text-sm opacity-60">
        Página {page + 1} de {totalPages}
      </span>

      <button
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className={buttonClass}
      >
        Siguiente →
      </button>
    </nav>
  )
}
import { Fragment } from 'react'

const fieldClass =
  'rounded-xl border border-line bg-white/80 px-3 py-2.5 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-400/40'

function pillClass(active) {
  return `shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
    active
      ? 'border-ink bg-ink text-white shadow-[inset_0_-2px_0_#f59a23]'
      : 'border-line bg-white/70 text-muted hover:border-ink/40 hover:text-ink'
  }`
}

export default function CatalogFilters({
  categories,
  brands,
  values,
  hasFilters,
  onChange,
  onClear,
}) {
  const parents = categories.filter((c) => !c.parentId)

  function handleSubmit(e) {
    e.preventDefault()
    const text = new FormData(e.currentTarget).get('q')
    onChange({ q: text.trim() })
  }

  return (
    <div className="mb-6 space-y-3">
      {/* Categorías rápidas */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        <button
          type="button"
          onClick={() => onChange({ category: '' })}
          className={pillClass(values.category === '')}
        >
          Todo
        </button>
        {parents.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onChange({ category: p.slug })}
            className={pillClass(values.category === p.slug)}
          >
            {p.name}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="glass flex flex-wrap gap-3 rounded-2xl p-3">
        <div className="relative min-w-48 flex-1">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            key={values.q}
            name="q"
            type="search"
            defaultValue={values.q}
            placeholder="Buscar productos..."
            className={`${fieldClass} w-full pl-9`}
          />
        </div>

        <select
          value={values.category}
          onChange={(e) => onChange({ category: e.target.value })}
          className={fieldClass}
        >
          <option value="">Todas las categorías</option>
          {parents.map((parent) => (
            <Fragment key={parent.id}>
              <option value={parent.slug}>{parent.name}</option>
              {categories
                .filter((c) => c.parentId === parent.id)
                .map((child) => (
                  <option key={child.id} value={child.slug}>
                    — {child.name}
                  </option>
                ))}
            </Fragment>
          ))}
        </select>

        <select
          value={values.brandId}
          onChange={(e) => onChange({ brandId: e.target.value })}
          className={fieldClass}
        >
          <option value="">Todas las marcas</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-primary btn-sm">
          Buscar
        </button>

        {hasFilters && (
          <button
            type="button"
            onClick={onClear}
            className="rounded-xl border border-line bg-white/70 px-4 py-2 text-sm text-muted hover:text-ink"
          >
            Limpiar filtros
          </button>
        )}
      </form>
    </div>
  )
}
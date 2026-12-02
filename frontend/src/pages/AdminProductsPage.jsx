import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import AdminIcon from '../admin/AdminIcon'
import PageHeader from '../admin/PageHeader'
import Switch from '../admin/Switch'
import { useFeedback } from '../admin/useFeedBack'
import { deleteProduct, getAdminProducts, patchProduct } from '../api/AdminApi'
import Pagination from '../components/Pagination'
import { readApiError } from '../utils/errors'
import { formatPrice, imageSrc } from '../utils/format'

const PAGE_SIZE = 10

const STATUS_TABS = [
  { value: '', label: 'Todos' },
  { value: 'true', label: 'Visibles' },
  { value: 'false', label: 'Ocultos' },
]

const rowButton =
  'inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition hover:border-ink disabled:opacity-50'
const rowDanger =
  'inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50'

function pillClass(active) {
  return `rounded-full border px-4 py-1.5 text-sm font-medium transition ${
    active
      ? 'border-ink bg-ink text-white shadow-[inset_0_-2px_0_#f59a23]'
      : 'border-line bg-white text-muted hover:border-ink/40 hover:text-ink'
  }`
}

function SkeletonRows() {
  return (
    <div className="divide-y divide-line" aria-hidden="true">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-4 px-4 py-4">
          <div className="h-12 w-12 rounded-lg bg-slate-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-slate-200" />
            <div className="h-3 w-1/5 rounded bg-slate-200" />
          </div>
          <div className="h-4 w-16 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  )
}

export default function AdminProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { toast, confirm } = useFeedback()

  // Los filtros viven en la URL, igual que en el catálogo
  const q = searchParams.get('q') ?? ''
  const active = searchParams.get('active') ?? ''
  const page = Number(searchParams.get('page')) || 0

  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: false })
  const [busyId, setBusyId] = useState(null)

  // reloadCount cambia después de borrar, para volver a pedir la lista
  const requestKey = `${q}|${active}|${page}|${reloadCount}`
  const loading = result.key !== requestKey
  const error = !loading && result.error
  const products = result.data?.content ?? []
  const totalPages = result.data?.page?.totalPages ?? 0
  const totalElements = result.data?.page?.totalElements ?? 0
  const hasFilters = Boolean(q || active)

  useEffect(() => {
    let ignore = false

    const params = { page, size: PAGE_SIZE }
    if (q) params.q = q
    if (active) params.active = active

    getAdminProducts(params)
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ key: requestKey, data: null, error: true })
      })

    return () => {
      ignore = true
    }
  }, [requestKey, q, active, page])

  function updateParams(changes) {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => {
      if (value === '' || value == null) next.delete(key)
      else next.set(key, value)
    })
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  function changePage(newPage) {
    updateParams({ page: newPage === 0 ? '' : newPage })
  }

  function handleSearch(e) {
    e.preventDefault()
    const text = new FormData(e.currentTarget).get('q')
    updateParams({ q: text.trim() })
  }

  // Cambia "activo" o "destacado" sin salir de la tabla
  async function handleToggle(product, changes, successText) {
    setBusyId(product.id)
    try {
      const updated = await patchProduct(product.id, changes)
      setResult((prev) =>
        prev.data
          ? {
              ...prev,
              data: {
                ...prev.data,
                content: prev.data.content.map((p) =>
                  p.id === product.id
                    ? { ...p, active: updated.active, featured: updated.featured }
                    : p,
                ),
              },
            }
          : prev,
      )
      toast(successText)
    } catch (err) {
      toast(readApiError(err)[0], 'error')
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(product) {
    const ok = await confirm({
      title: 'Eliminar producto',
      message:
        `¿Eliminar "${product.name}"?\n\nSe borrarán también sus fotos y no se puede deshacer. ` +
        'Si solo quieres ocultarlo de la tienda, usa el interruptor de la tabla.',
      confirmLabel: 'Eliminar',
      danger: true,
    })
    if (!ok) return

    setBusyId(product.id)
    try {
      await deleteProduct(product.id)
      toast('Producto eliminado')
      // Si era el último de la página, retrocede una página
      if (products.length === 1 && page > 0) changePage(page - 1)
      else setReloadCount((c) => c + 1)
    } catch (err) {
      toast(readApiError(err)[0], 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="catálogo"
        title="Productos"
        description="¿Se agotó algo? Apaga su interruptor y desaparece de la tienda al instante."
        action={
          <Link to="/admin/productos/nuevo" className="btn-primary btn-sm">
            <AdminIcon name="plus" className="h-4 w-4" />
            Nuevo producto
          </Link>
        }
      />

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div className="flex gap-2">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => updateParams({ active: tab.value })}
              className={pillClass(active === tab.value)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearch} className="flex min-w-60 flex-1 gap-2">
          <input
            key={q}
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Buscar por nombre..."
            className="field"
          />
          <button type="submit" className="btn-primary btn-sm">
            Buscar
          </button>
        </form>

        {hasFilters && (
          <button type="button" onClick={() => setSearchParams({})} className="btn-outline">
            Limpiar
          </button>
        )}
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar los productos
        </p>
      )}

      {!error && (
        <section className="panel overflow-hidden">
          {loading ? (
            <SkeletonRows />
          ) : products.length === 0 ? (
            <p className="p-10 text-center text-muted">
              {hasFilters
                ? 'No hay productos con esos filtros.'
                : 'Aún no hay productos. Crea el primero con "Nuevo producto".'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-3xl text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3">Producto</th>
                    <th className="px-4 py-3">Categoría</th>
                    <th className="px-4 py-3">Precio</th>
                    <th className="px-4 py-3">En la tienda</th>
                    <th className="px-4 py-3 text-center">Destacado</th>
                    <th className="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {products.map((p) => {
                    const src = imageSrc(p.mainImageUrl)
                    const busy = busyId === p.id
                    return (
                      <tr key={p.id} className="transition hover:bg-slate-50/70">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                              {src && (
                                <img src={src} alt="" className="h-full w-full object-contain" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="line-clamp-1 font-semibold">{p.name}</p>
                              <p className="font-mono text-xs text-muted">{p.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p>{p.categoryName}</p>
                          <p className="text-xs text-muted">{p.brandName ?? 'Sin marca'}</p>
                        </td>
                        <td className="px-4 py-3 font-mono font-bold">{formatPrice(p.price)}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={p.active}
                              disabled={busy}
                              label={`${p.active ? 'Ocultar' : 'Mostrar'} ${p.name} en la tienda`}
                              onChange={(value) =>
                                handleToggle(
                                  p,
                                  { active: value },
                                  value ? 'Producto visible en la tienda' : 'Producto oculto de la tienda',
                                )
                              }
                            />
                            <span
                              className={`text-xs font-medium ${
                                p.active ? 'text-green-700' : 'text-muted'
                              }`}
                            >
                              {p.active ? 'Visible' : 'Oculto'}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            disabled={busy}
                            aria-pressed={p.featured}
                            aria-label={
                              p.featured ? 'Quitar de destacados' : 'Marcar como destacado'
                            }
                            title={p.featured ? 'Quitar de destacados' : 'Marcar como destacado'}
                            onClick={() =>
                              handleToggle(
                                p,
                                { featured: !p.featured },
                                p.featured ? 'Quitado de destacados' : 'Marcado como destacado',
                              )
                            }
                            className={`text-2xl leading-none transition disabled:opacity-50 ${
                              p.featured
                                ? 'text-brand-500 drop-shadow-[0_0_6px_rgba(245,154,35,0.7)]'
                                : 'text-slate-300 hover:text-brand-500'
                            }`}
                          >
                            {p.featured ? '★' : '☆'}
                          </button>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            <Link to={`/admin/productos/${p.id}/editar`} className={rowButton}>
                              <AdminIcon name="edit" className="h-4 w-4" />
                              Editar
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(p)}
                              disabled={busy}
                              aria-label={`Eliminar ${p.name}`}
                              className={rowDanger}
                            >
                              <AdminIcon name="trash" className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {!loading && !error && (
        <>
          <p className="mt-3 font-mono text-xs text-muted">
            {totalElements} {totalElements === 1 ? 'producto' : 'productos'}
          </p>
          <Pagination page={page} totalPages={totalPages} onChange={changePage} />
        </>
      )}
    </div>
  )
}
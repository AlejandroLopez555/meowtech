import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminIcon from '../admin/AdminIcon'
import PageHeader from '../admin/PageHeader'
import { getAdminProducts } from '../api/AdminApi'
import { getBrands, getCategories, getProducts } from '../api/productApi'
import { useAuth } from '../auth/useAuth'
import { formatPrice, imageSrc } from '../utils/format'

function StatCard({ to, label, value, accent }) {
  const body = (
    <>
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-mono text-3xl font-bold">{value ?? '—'}</p>
    </>
  )
  const className = `panel block border-t-4 p-5 transition ${accent} ${
    to ? 'hover:-translate-y-0.5 hover:shadow-lg' : ''
  }`

  return to ? (
    <Link to={to} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  )
}

export default function AdminDashboardPage() {
  const { user } = useAuth()
  const [state, setState] = useState({ status: 'loading', data: null })

  useEffect(() => {
    let ignore = false

    Promise.all([
      getAdminProducts({ size: 5 }),
      getAdminProducts({ size: 1, active: true }),
      getAdminProducts({ size: 1, active: false }),
      getProducts({ size: 1, featured: true }),
      getCategories(),
      getBrands(),
    ])
      .then(([recent, active, inactive, featured, categories, brands]) => {
        if (ignore) return
        setState({
          status: 'ready',
          data: {
            total: recent.page?.totalElements ?? 0,
            active: active.page?.totalElements ?? 0,
            inactive: inactive.page?.totalElements ?? 0,
            featured: featured.page?.totalElements ?? 0,
            categories: categories.length,
            brands: brands.length,
            recent: recent.content ?? [],
          },
        })
      })
      .catch(() => {
        if (!ignore) setState({ status: 'error', data: null })
      })

    return () => {
      ignore = true
    }
  }, [])

  const d = state.data

  return (
    <div>
      <PageHeader
        eyebrow="panel"
        title={`Hola, ${user?.username ?? 'admin'}`}
        description="Resumen de tu tienda."
        action={
          <Link to="/admin/productos/nuevo" className="btn-primary btn-sm">
            <AdminIcon name="plus" className="h-4 w-4" />
            Nuevo producto
          </Link>
        }
      />

      {state.status === 'error' && (
        <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          No se pudieron cargar los datos del panel.
        </p>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard to="/admin/productos" label="Productos" value={d?.total} accent="border-t-ink" />
        <StatCard
          to="/admin/productos?active=true"
          label="Visibles en la tienda"
          value={d?.active}
          accent="border-t-green-500"
        />
        <StatCard
          to="/admin/productos?active=false"
          label="Ocultos"
          value={d?.inactive}
          accent="border-t-slate-400"
        />
        <StatCard label="Destacados" value={d?.featured} accent="border-t-brand-500" />
        <StatCard
          to="/admin/categorias"
          label="Categorías"
          value={d?.categories}
          accent="border-t-accent-500"
        />
        <StatCard
          to="/admin/marcas"
          label="Marcas"
          value={d?.brands}
          accent="border-t-accent-500"
        />
      </div>

      <section className="panel mt-8 overflow-hidden">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-semibold">Últimos productos</h2>
          <Link to="/admin/productos" className="text-sm font-medium hover:underline">
            Ver todos →
          </Link>
        </div>

        {state.status === 'loading' && <p className="p-5 text-sm text-muted">Cargando...</p>}

        {d && d.recent.length === 0 && (
          <p className="p-5 text-sm text-muted">
            Aún no hay productos. Crea el primero con "Nuevo producto".
          </p>
        )}

        {d && d.recent.length > 0 && (
          <ul className="divide-y divide-line">
            {d.recent.map((p) => {
              const src = imageSrc(p.mainImageUrl)
              return (
                <li key={p.id}>
                  <Link
                    to={`/admin/productos/${p.id}/editar`}
                    className="flex items-center gap-4 px-5 py-3 transition hover:bg-slate-50"
                  >
                    <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
                      {src && <img src={src} alt="" className="h-full w-full object-contain" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-muted">{p.categoryName}</p>
                    </div>
                    <span
                      className={`hidden rounded-full px-2.5 py-0.5 text-xs font-semibold sm:inline ${
                        p.active ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {p.active ? 'Visible' : 'Oculto'}
                    </span>
                    <span className="font-mono font-bold">{formatPrice(p.price)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
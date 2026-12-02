import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getBrands, getCategories, getProducts } from '../api/productApi'
import CatalogFilters from '../components/CatalogFilters'
import Pagination from '../components/Pagination'
import ProductCard from '../components/ProductCard'
import ProductGridSkeleton from '../components/ProductGridSkeleton'
import ProductModal from '../components/ProductModal'
import SectionTitle from '../components/SectionTitle'

const PAGE_SIZE = 12

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Los filtros viven en la URL
  const category = searchParams.get('category') ?? ''
  const brandId = searchParams.get('brandId') ?? ''
  const q = searchParams.get('q') ?? ''
  const page = Number(searchParams.get('page')) || 0
  const productSlug = searchParams.get('producto')

  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [result, setResult] = useState({ key: null, data: null, error: false })

  // Identifica "qué búsqueda" muestra el resultado guardado
  const requestKey = `${category}|${brandId}|${q}|${page}`
  const loading = result.key !== requestKey
  const error = !loading && result.error
  const products = result.data?.content ?? []
  const totalPages = result.data?.page?.totalPages ?? 0
  const totalElements = result.data?.page?.totalElements ?? 0
  const hasFilters = Boolean(category || brandId || q)

  // Categorías y marcas: una sola vez
  useEffect(() => {
    Promise.all([getCategories(), getBrands()])
      .then(([c, b]) => {
        setCategories(c)
        setBrands(b)
      })
      .catch(() => {})
  }, [])

  // Productos: cada vez que cambia un filtro o la página
  useEffect(() => {
    let ignore = false

    const params = { page, size: PAGE_SIZE }
    if (category) params.category = category
    if (brandId) params.brandId = brandId
    if (q) params.q = q

    getProducts(params)
      .then((data) => {
        if (!ignore) setResult({ key: requestKey, data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ key: requestKey, data: null, error: true })
      })

    return () => {
      ignore = true
    }
  }, [requestKey, category, brandId, q, page])

  // Cambia filtros en la URL; al cambiar un filtro vuelve a la página 1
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
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function openProduct(slug) {
    const next = new URLSearchParams(searchParams)
    next.set('producto', slug)
    setSearchParams(next)
  }

  function closeProduct() {
    const next = new URLSearchParams(searchParams)
    next.delete('producto')
    setSearchParams(next, { replace: true })
  }

  return (
    <div>
      <SectionTitle as="h1" eyebrow="// catálogo" title="Todos los productos" />

      <CatalogFilters
        categories={categories}
        brands={brands}
        values={{ category, brandId, q }}
        hasFilters={hasFilters}
        onChange={updateParams}
        onClear={() => setSearchParams({})}
      />

      {loading && (
        <>
          <p role="status" className="sr-only">
            Cargando productos...
          </p>
          <ProductGridSkeleton />
        </>
      )}

      {error && (
        <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          No se pudieron cargar los productos
        </p>
      )}

      {!loading && !error && (
        <>
          <p className="mb-4 font-mono text-xs text-muted">
            {totalElements} {totalElements === 1 ? 'producto' : 'productos'}
          </p>

          {products.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line p-10 text-center text-muted">
              No encontramos productos con esos filtros.
            </p>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} onSelect={openProduct} />
              ))}
            </div>
          )}

          <Pagination page={page} totalPages={totalPages} onChange={changePage} />
        </>
      )}

      {productSlug && (
        <ProductModal key={productSlug} slug={productSlug} onClose={closeProduct} />
      )}
    </div>
  )
}
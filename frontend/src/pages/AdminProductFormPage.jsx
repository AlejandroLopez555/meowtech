import { useEffect, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import PageHeader from '../admin/PageHeader'
import { getAdminProduct } from '../api/AdminApi'
import { getBrands, getCategories } from '../api/productApi'
import ProductForm from '../components/ProductForm'
import ProductImages from '../components/ProductImages'

export default function AdminProductFormPage() {
  const { id } = useParams()
  const location = useLocation()
  const key = id ?? 'new'

  const [result, setResult] = useState({ key: null, data: null, error: null })

  useEffect(() => {
    let ignore = false

    Promise.all([
      getCategories(),
      getBrands(),
      id ? getAdminProduct(id) : Promise.resolve(null),
    ])
      .then(([categories, brands, product]) => {
        if (!ignore) {
          setResult({ key, data: { categories, brands, product }, error: null })
        }
      })
      .catch((err) => {
        if (!ignore) {
          setResult({
            key,
            data: null,
            error: err.response?.status === 404 ? 'notfound' : 'generic',
          })
        }
      })

    return () => {
      ignore = true
    }
  }, [id, key])

  const loading = result.key !== key

  return (
    <div className="max-w-3xl">
      <Link to="/admin/productos" className="text-sm text-muted hover:text-ink">
        ← Volver a productos
      </Link>
      <div className="mt-3">
        <PageHeader
          eyebrow="catálogo"
          title={id ? 'Editar producto' : 'Nuevo producto'}
        />
      </div>

      {loading && <p className="text-muted">Cargando...</p>}

      {!loading && result.error === 'notfound' && (
        <p className="text-red-700">No encontramos este producto.</p>
      )}
      {!loading && result.error === 'generic' && (
        <p className="text-red-700">No se pudo cargar el formulario.</p>
      )}

      {!loading && result.data && (
        <div className="space-y-6">
          {result.data.product && (
            <ProductImages
              key={key}
              productId={result.data.product.id}
              initialImages={result.data.product.images}
            />
          )}

          <ProductForm
            key={key}
            product={result.data.product}
            categories={result.data.categories}
            brands={result.data.brands}
            justCreated={Boolean(location.state?.created)}
          />
        </div>
      )}
    </div>
  )
}
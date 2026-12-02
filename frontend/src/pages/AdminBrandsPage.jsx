import { useEffect, useState } from 'react'
import PageHeader from '../admin/PageHeader'
import { useFeedback } from '../admin/useFeedBack'
import { createBrand, deleteBrand, updateBrand } from '../api/AdminApi'
import { getBrands } from '../api/productApi'
import { readApiError } from '../utils/errors'

const rowButton =
  'rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition hover:border-ink'
const rowDanger =
  'rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50'

export default function AdminBrandsPage() {
  const { toast, confirm } = useFeedback()
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ key: null, brands: [], error: false })

  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const firstLoad = result.key === null
  const { brands, error } = result

  useEffect(() => {
    let ignore = false

    getBrands()
      .then((data) => {
        if (!ignore) setResult({ key: reloadCount, brands: data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ key: reloadCount, brands: [], error: true })
      })

    return () => {
      ignore = true
    }
  }, [reloadCount])

  function resetForm() {
    setEditing(null)
    setName('')
  }

  function startEdit(brand) {
    setEditing(brand)
    setName(brand.name)
    setErrors([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrors([])
    setSubmitting(true)

    const body = { name: name.trim() }

    try {
      if (editing) await updateBrand(editing.id, body)
      else await createBrand(body)

      toast(editing ? 'Marca actualizada' : 'Marca creada')
      resetForm()
      setReloadCount((c) => c + 1)
    } catch (err) {
      setErrors(readApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(brand) {
    const ok = await confirm({
      title: 'Eliminar marca',
      message: `¿Eliminar la marca "${brand.name}"?`,
      confirmLabel: 'Eliminar',
      danger: true,
    })
    if (!ok) return

    setErrors([])
    setDeletingId(brand.id)

    try {
      await deleteBrand(brand.id)
      if (editing?.id === brand.id) resetForm()
      toast('Marca eliminada')
      setReloadCount((c) => c + 1)
    } catch (err) {
      setErrors(readApiError(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="max-w-3xl">
      <PageHeader
        eyebrow="catálogo"
        title="Marcas"
        description="Administra las marcas disponibles para tus productos."
      />

      {errors.length > 0 && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {errors.map((m) => (
            <p key={m}>{m}</p>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="panel mb-8 p-5">
        <h2 className="mb-4 font-semibold">
          {editing ? `Editar "${editing.name}"` : 'Nueva marca'}
        </h2>

        <label htmlFor="brand-name" className="mb-1 block text-sm font-medium">
          Nombre *
        </label>
        <input
          id="brand-name"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="field sm:max-w-sm"
        />

        <div className="mt-4 flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary btn-sm">
            {submitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear marca'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                resetForm()
                setErrors([])
              }}
              className="btn-outline"
            >
              Cancelar edición
            </button>
          )}
        </div>
      </form>

      {firstLoad && <p className="text-muted">Cargando...</p>}
      {error && <p className="text-red-700">No se pudieron cargar las marcas.</p>}

      {!firstLoad && !error && (
        <ul className="panel divide-y divide-line overflow-hidden">
          {brands.length === 0 && <li className="px-4 py-3 text-muted">Aún no hay marcas.</li>}
          {brands.map((brand) => (
            <li key={brand.id} className="flex items-center justify-between gap-3 px-4 py-3">
              <p className="font-semibold">{brand.name}</p>
              <div className="flex gap-2">
                <button type="button" onClick={() => startEdit(brand)} className={rowButton}>
                  Editar
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(brand)}
                  disabled={deletingId === brand.id}
                  className={rowDanger}
                >
                  {deletingId === brand.id ? 'Eliminando...' : 'Eliminar'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
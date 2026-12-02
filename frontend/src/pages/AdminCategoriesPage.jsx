import { useEffect, useState } from 'react'
import PageHeader from '../admin/PageHeader'
import { useFeedback } from '../admin/useFeedBack'
import { createCategory, deleteCategory, updateCategory } from '../api/AdminApi'
import { getCategories } from '../api/productApi'
import { readApiError } from '../utils/errors'

const rowButton =
  'rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium transition hover:border-ink'
const rowDanger =
  'rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 transition hover:bg-red-50 disabled:opacity-50'

function CategoryRow({ category, isChild, deleting, onEdit, onDelete }) {
  return (
    <li
      className={`flex items-center justify-between gap-3 py-3 ${
        isChild ? 'bg-slate-50/60 pl-10 pr-4' : 'px-4'
      }`}
    >
      <div>
        <p className={isChild ? 'text-ink/80' : 'font-semibold'}>
          {isChild && <span className="mr-1 text-brand-500">└</span>}
          {category.name}
        </p>
        <p className="font-mono text-xs text-muted">{category.slug}</p>
      </div>
      <div className="flex gap-2">
        <button type="button" onClick={() => onEdit(category)} className={rowButton}>
          Editar
        </button>
        <button
          type="button"
          onClick={() => onDelete(category)}
          disabled={deleting}
          className={rowDanger}
        >
          {deleting ? 'Eliminando...' : 'Eliminar'}
        </button>
      </div>
    </li>
  )
}

export default function AdminCategoriesPage() {
  const { toast, confirm } = useFeedback()
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ key: null, categories: [], error: false })

  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [parentId, setParentId] = useState('')
  const [errors, setErrors] = useState([])
  const [submitting, setSubmitting] = useState(false)
  const [deletingId, setDeletingId] = useState(null)

  const firstLoad = result.key === null
  const { categories, error } = result
  const parents = categories.filter((c) => !c.parentId)
  const childrenOf = (id) => categories.filter((c) => c.parentId === id)

  // Una categoría que ya tiene subcategorías no puede pasar a ser subcategoría
  const editingHasChildren = editing ? childrenOf(editing.id).length > 0 : false
  const parentOptions = parents.filter((p) => p.id !== editing?.id)

  useEffect(() => {
    let ignore = false

    getCategories()
      .then((data) => {
        if (!ignore) setResult({ key: reloadCount, categories: data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ key: reloadCount, categories: [], error: true })
      })

    return () => {
      ignore = true
    }
  }, [reloadCount])

  function resetForm() {
    setEditing(null)
    setName('')
    setParentId('')
  }

  function startEdit(category) {
    setEditing(category)
    setName(category.name)
    setParentId(category.parentId ? String(category.parentId) : '')
    setErrors([])
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErrors([])
    setSubmitting(true)

    const body = { name: name.trim(), parentId: parentId ? Number(parentId) : null }

    try {
      if (editing) await updateCategory(editing.id, body)
      else await createCategory(body)

      toast(editing ? 'Categoría actualizada' : 'Categoría creada')
      resetForm()
      setReloadCount((c) => c + 1)
    } catch (err) {
      setErrors(readApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(category) {
    const ok = await confirm({
      title: 'Eliminar categoría',
      message: `¿Eliminar la categoría "${category.name}"?`,
      confirmLabel: 'Eliminar',
      danger: true,
    })
    if (!ok) return

    setErrors([])
    setDeletingId(category.id)

    try {
      await deleteCategory(category.id)
      if (editing?.id === category.id) resetForm()
      toast('Categoría eliminada')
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
        title="Categorías"
        description="Organiza tus productos en categorías y subcategorías."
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
          {editing ? `Editar "${editing.name}"` : 'Nueva categoría'}
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cat-name" className="mb-1 block text-sm font-medium">
              Nombre *
            </label>
            <input
              id="cat-name"
              required
              maxLength={100}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field"
            />
          </div>

          <div>
            <label htmlFor="cat-parent" className="mb-1 block text-sm font-medium">
              Categoría principal
            </label>
            <select
              id="cat-parent"
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              disabled={editingHasChildren}
              className="field"
            >
              <option value="">Ninguna (es una categoría principal)</option>
              {parentOptions.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {editingHasChildren && (
              <p className="mt-1 text-xs text-muted">
                Tiene subcategorías, por eso no puede colgar de otra.
              </p>
            )}
          </div>
        </div>

        {editing && (
          <p className="mt-3 text-xs text-muted">
            Si cambias el nombre, también cambia su enlace (<code>{editing.slug}</code>), y los
            enlaces guardados al catálogo con el nombre anterior dejarán de filtrar.
          </p>
        )}

        <div className="mt-4 flex gap-3">
          <button type="submit" disabled={submitting} className="btn-primary btn-sm">
            {submitting ? 'Guardando...' : editing ? 'Guardar cambios' : 'Crear categoría'}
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
      {error && <p className="text-red-700">No se pudieron cargar las categorías.</p>}

      {!firstLoad && !error && (
        <ul className="panel divide-y divide-line overflow-hidden">
          {parents.length === 0 && (
            <li className="px-4 py-3 text-muted">Aún no hay categorías.</li>
          )}
          {parents.map((parent) => (
            <li key={parent.id}>
              <ul className="divide-y divide-line">
                <CategoryRow
                  category={parent}
                  deleting={deletingId === parent.id}
                  onEdit={startEdit}
                  onDelete={handleDelete}
                />
                {childrenOf(parent.id).map((child) => (
                  <CategoryRow
                    key={child.id}
                    category={child}
                    isChild
                    deleting={deletingId === child.id}
                    onEdit={startEdit}
                    onDelete={handleDelete}
                  />
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
import { Fragment, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminIcon from '../admin/AdminIcon'
import Switch from '../admin/Switch'
import { useFeedback } from '../admin/useFeedBack'
import { createProduct, updateProduct } from '../api/AdminApi'

const OPTION_TYPES = [
  { value: 'COLOR', label: 'Color' },
  { value: 'STORAGE', label: 'Almacenamiento' },
  { value: 'RAM', label: 'RAM' },
  { value: 'SIZE', label: 'Tamaño' },
  { value: 'OTHER', label: 'Otro' },
]

const FIELD_LABELS = {
  name: 'Nombre',
  description: 'Descripción',
  price: 'Precio',
  categoryId: 'Categoría',
  brandId: 'Marca',
}

const labelClass = 'mb-1 block text-sm font-medium'
const addButton = 'btn-outline mt-3'
const removeButton =
  'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-300 bg-white text-red-700 transition hover:bg-red-50'

// Convierte el producto de la API en los valores del formulario (todo como texto)
function toFormValues(product) {
  return {
    name: product?.name ?? '',
    description: product?.description ?? '',
    price: product?.price != null ? String(product.price) : '',
    categoryId: product?.category ? String(product.category.id) : '',
    brandId: product?.brand ? String(product.brand.id) : '',
    active: product?.active ?? true,
    featured: product?.featured ?? false,
    specs: (product?.specs ?? []).map((s) => ({ label: s.label, value: s.value })),
    options: (product?.options ?? []).map((o) => ({
      type: o.type,
      value: o.value,
      hexColor: o.hexColor ?? '',
    })),
  }
}

// Convierte los valores del formulario en lo que espera el backend
function buildPayload(form) {
  return {
    name: form.name.trim(),
    description: form.description.trim() || null,
    price: Number(form.price),
    categoryId: Number(form.categoryId),
    brandId: form.brandId ? Number(form.brandId) : null,
    active: form.active,
    featured: form.featured,
    // Las filas completamente vacías se ignoran
    specs: form.specs
      .filter((s) => s.label.trim() || s.value.trim())
      .map((s) => ({ label: s.label.trim(), value: s.value.trim() })),
    options: form.options
      .filter((o) => o.value.trim())
      .map((o) => ({
        type: o.type,
        value: o.value.trim(),
        hexColor: o.type === 'COLOR' && o.hexColor ? o.hexColor : null,
      })),
  }
}

function describeField(field) {
  if (field.startsWith('specs')) return 'Ficha técnica'
  if (field.startsWith('options')) return 'Opciones'
  return FIELD_LABELS[field] ?? field
}

function readErrors(err) {
  const data = err.response?.data
  if (data?.errors) {
    return Object.entries(data.errors).map(
      ([field, message]) => `${describeField(field)}: ${message}`,
    )
  }
  if (data?.detail) return [data.detail]
  return ['No se pudo guardar el producto. Revisa tu conexión e intenta de nuevo.']
}

function Section({ title, hint, children }) {
  return (
    <section className="panel p-5">
      <h2 className="font-semibold">{title}</h2>
      {hint && <p className="mb-4 mt-0.5 text-sm text-muted">{hint}</p>}
      {!hint && <div className="mb-4" />}
      {children}
    </section>
  )
}

export default function ProductForm({ product, categories, brands, justCreated }) {
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const isEdit = Boolean(product)
  const formRef = useRef(null)

  const [form, setForm] = useState(() => toFormValues(product))
  const [baseline, setBaseline] = useState(() => JSON.stringify(toFormValues(product)))
  const [errors, setErrors] = useState([])
  const [created, setCreated] = useState(Boolean(justCreated))
  const [submitting, setSubmitting] = useState(false)

  const parents = categories.filter((c) => !c.parentId)
  const dirty = JSON.stringify(form) !== baseline

  // Ctrl + S guarda el formulario
  useEffect(() => {
    function handleKey(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault()
        formRef.current?.requestSubmit()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  // Avisa antes de cerrar o recargar la pestaña con cambios sin guardar
  useEffect(() => {
    if (!dirty) return
    function handleUnload(e) {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', handleUnload)
    return () => window.removeEventListener('beforeunload', handleUnload)
  }, [dirty])

  // Cualquier cambio en el formulario oculta el aviso de "producto creado"
  function change(updater) {
    setForm(updater)
    setCreated(false)
  }

  function setField(name, value) {
    change((f) => ({ ...f, [name]: value }))
  }

  function updateRow(list, index, changes) {
    change((f) => ({
      ...f,
      [list]: f[list].map((row, i) => (i === index ? { ...row, ...changes } : row)),
    }))
  }

  function addRow(list, row) {
    change((f) => ({ ...f, [list]: [...f[list], row] }))
  }

  function removeRow(list, index) {
    change((f) => ({ ...f, [list]: f[list].filter((_, i) => i !== index) }))
  }

  function changeOptionType(index, type) {
    const current = form.options[index]
    updateRow('options', index, {
      type,
      hexColor: type === 'COLOR' ? current.hexColor || '#000000' : '',
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (submitting) return

    setErrors([])
    setSubmitting(true)

    try {
      const payload = buildPayload(form)

      if (isEdit) {
        const updated = await updateProduct(product.id, payload)
        const values = toFormValues(updated)
        setForm(values)
        setBaseline(JSON.stringify(values))
        toast('Cambios guardados')
      } else {
        const createdProduct = await createProduct(payload)
        navigate(`/admin/productos/${createdProduct.id}/editar`, {
          replace: true,
          state: { created: true },
        })
      }
    } catch (err) {
      setErrors(readErrors(err))
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {created && (
        <p
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
        >
          Producto creado. Ahora puedes agregarle fotos en la sección de arriba.
        </p>
      )}

      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <p className="mb-1 font-semibold">No se pudo guardar:</p>
          <ul className="list-inside list-disc">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        </div>
      )}

      <Section title="Información básica">
        <label htmlFor="name" className={labelClass}>
          Nombre *
        </label>
        <input
          id="name"
          required
          maxLength={150}
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          className="field"
        />
        {isEdit && (
          <p className="mt-1 text-xs text-muted">
            Si cambias el nombre, también cambia el enlace del producto.
          </p>
        )}

        <label htmlFor="description" className={`${labelClass} mt-4`}>
          Descripción
        </label>
        <textarea
          id="description"
          rows={10}
          maxLength={5000}
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          className="field"
        />

        <label htmlFor="price" className={`${labelClass} mt-4`}>
          Precio (USD) *
        </label>
        <input
          id="price"
          type="number"
          required
          min="0.01"
          step="0.01"
          value={form.price}
          onChange={(e) => setField('price', e.target.value)}
          className="field sm:max-w-48"
        />
      </Section>

      <Section title="Clasificación">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="categoryId" className={labelClass}>
              Categoría *
            </label>
            <select
              id="categoryId"
              required
              value={form.categoryId}
              onChange={(e) => setField('categoryId', e.target.value)}
              className="field"
            >
              <option value="">Selecciona una categoría</option>
              {parents.map((parent) => (
                <Fragment key={parent.id}>
                  <option value={parent.id}>{parent.name}</option>
                  {categories
                    .filter((c) => c.parentId === parent.id)
                    .map((child) => (
                      <option key={child.id} value={child.id}>
                        — {child.name}
                      </option>
                    ))}
                </Fragment>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="brandId" className={labelClass}>
              Marca
            </label>
            <select
              id="brandId"
              value={form.brandId}
              onChange={(e) => setField('brandId', e.target.value)}
              className="field"
            >
              <option value="">Sin marca</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Section>

      <Section
        title="Ficha técnica"
        hint="Características del producto, como Pantalla: 27 pulgadas o Frecuencia: 144Hz."
      >
        <div className="space-y-3">
          {form.specs.map((spec, index) => (
            <div key={index} className="flex gap-2">
              <input
                aria-label={`Etiqueta ${index + 1}`}
                placeholder="Ej. Frecuencia"
                maxLength={100}
                value={spec.label}
                onChange={(e) => updateRow('specs', index, { label: e.target.value })}
                className="field"
              />
              <input
                aria-label={`Valor ${index + 1}`}
                placeholder="Ej. 144Hz"
                maxLength={255}
                value={spec.value}
                onChange={(e) => updateRow('specs', index, { value: e.target.value })}
                className="field"
              />
              <button
                type="button"
                onClick={() => removeRow('specs', index)}
                aria-label={`Quitar especificación ${index + 1}`}
                className={removeButton}
              >
                <AdminIcon name="trash" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => addRow('specs', { label: '', value: '' })}
          className={addButton}
        >
          <AdminIcon name="plus" className="h-4 w-4" />
          Agregar especificación
        </button>
      </Section>

      <Section
        title="Opciones"
        hint="Variantes que el cliente puede elegir, como colores o capacidades. Si el producto no tiene, déjalo vacío."
      >
        <div className="space-y-3">
          {form.options.map((option, index) => (
            <div key={index} className="flex flex-wrap gap-2">
              <select
                aria-label={`Tipo de opción ${index + 1}`}
                value={option.type}
                onChange={(e) => changeOptionType(index, e.target.value)}
                className="field w-auto"
              >
                {OPTION_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>

              <input
                aria-label={`Valor de opción ${index + 1}`}
                placeholder={option.type === 'COLOR' ? 'Ej. Negro' : 'Ej. 128GB'}
                maxLength={100}
                value={option.value}
                onChange={(e) => updateRow('options', index, { value: e.target.value })}
                className="field min-w-40 flex-1"
              />

              {option.type === 'COLOR' && (
                <input
                  type="color"
                  aria-label={`Color de opción ${index + 1}`}
                  value={option.hexColor || '#000000'}
                  onChange={(e) => updateRow('options', index, { hexColor: e.target.value })}
                  className="h-10 w-14 cursor-pointer rounded-xl border border-line bg-white p-1"
                />
              )}

              <button
                type="button"
                onClick={() => removeRow('options', index)}
                aria-label={`Quitar opción ${index + 1}`}
                className={removeButton}
              >
                <AdminIcon name="trash" className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => addRow('options', { type: 'COLOR', value: '', hexColor: '#000000' })}
          className={addButton}
        >
          <AdminIcon name="plus" className="h-4 w-4" />
          Agregar opción
        </button>
      </Section>

      <Section title="Estado">
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Visible en la tienda</p>
              <p className="text-xs text-muted">Si lo apagas, el producto se oculta (por ejemplo, si se agotó).</p>
            </div>
            <Switch
              checked={form.active}
              onChange={(value) => setField('active', value)}
              label="Visible en la tienda"
            />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Destacado</p>
              <p className="text-xs text-muted">Aparece en la sección de destacados del inicio.</p>
            </div>
            <Switch
              checked={form.featured}
              onChange={(value) => setField('featured', value)}
              label="Destacado"
            />
          </div>
        </div>
      </Section>

      {!isEdit && (
        <p className="text-sm text-muted">Las fotos se agregan después de crear el producto.</p>
      )}

      {/* Barra de guardado fija */}
      <div className="glass glass-strong sticky bottom-4 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
        <p className="text-sm" aria-live="polite">
          {dirty ? (
            <span className="flex items-center gap-2 font-medium">
              <span className="h-2 w-2 rounded-full bg-brand-500 shadow-[0_0_8px_rgba(245,154,35,0.9)]" />
              Cambios sin guardar
            </span>
          ) : (
            <span className="text-muted">
              {isEdit ? 'Todo guardado' : 'Completa los datos y crea el producto'}
            </span>
          )}
        </p>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs text-muted sm:inline">Ctrl + S</span>
          <Link to="/admin/productos" className="btn-outline">
            Volver
          </Link>
          <button
            type="submit"
            disabled={submitting || (isEdit && !dirty)}
            className="btn-primary btn-sm"
          >
            {submitting ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear producto'}
          </button>
        </div>
      </div>
    </form>
  )
}
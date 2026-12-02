import { useState } from 'react'
import AdminIcon from '../admin/AdminIcon'
import { useFeedback } from '../admin/useFeedBack'
import { deleteImage, reorderImages, setMainImage, uploadImages } from '../api/AdminApi'
import { readApiError } from '../utils/errors'
import { imageSrc } from '../utils/format'

const MAX_IMAGES = 8
const MAX_SIZE_MB = 5
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const smallButton =
  'flex h-8 min-w-8 items-center justify-center rounded-lg border border-line bg-white px-2 text-xs font-medium transition hover:border-ink disabled:cursor-not-allowed disabled:opacity-40'

function readError(err) {
  if (err.response?.status === 413) {
    return 'Las imágenes son demasiado grandes (máximo 5 MB cada una).'
  }
  return readApiError(err)[0]
}

export default function ProductImages({ productId, initialImages }) {
  const { toast, confirm } = useFeedback()
  const [images, setImages] = useState(initialImages)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState('')

  const full = images.length >= MAX_IMAGES

  // Ejecuta una acción del backend y actualiza las fotos con lo que responde
  async function run(action, successText) {
    setError('')
    setBusy(true)
    try {
      const updated = await action()
      setImages(updated.images)
      if (successText) toast(successText)
    } catch (err) {
      setError(readError(err))
    } finally {
      setBusy(false)
    }
  }

  function handleFiles(files) {
    if (files.length === 0) return

    if (images.length + files.length > MAX_IMAGES) {
      setError(`Máximo ${MAX_IMAGES} fotos por producto.`)
      return
    }
    if (files.some((f) => !ALLOWED_TYPES.includes(f.type))) {
      setError('Solo se permiten imágenes JPG, PNG o WEBP.')
      return
    }
    if (files.some((f) => f.size > MAX_SIZE_MB * 1024 * 1024)) {
      setError(`Cada imagen debe pesar menos de ${MAX_SIZE_MB} MB.`)
      return
    }

    run(
      () => uploadImages(productId, files),
      files.length === 1 ? 'Foto subida' : `${files.length} fotos subidas`,
    )
  }

  function handleInput(e) {
    const input = e.currentTarget
    const files = Array.from(input.files)
    input.value = '' // permite volver a elegir el mismo archivo
    handleFiles(files)
  }

  function handleDrop(e) {
    e.preventDefault()
    setDragging(false)
    if (busy || full) return
    handleFiles(Array.from(e.dataTransfer.files))
  }

  function move(index, direction) {
    const ids = images.map((img) => img.id)
    const target = index + direction
    const temp = ids[index]
    ids[index] = ids[target]
    ids[target] = temp
    run(() => reorderImages(productId, ids), 'Orden actualizado')
  }

  async function handleDelete(image) {
    const ok = await confirm({
      title: 'Eliminar foto',
      message: 'Esta foto se borrará del producto y no se puede deshacer.',
      confirmLabel: 'Eliminar',
      danger: true,
    })
    if (ok) run(() => deleteImage(productId, image.id), 'Foto eliminada')
  }

  return (
    <section className="panel p-5">
      <h2 className="font-semibold">
        Fotos{' '}
        <span className="text-sm font-normal text-muted">
          ({images.length}/{MAX_IMAGES})
        </span>
      </h2>
      <p className="mb-4 mt-0.5 text-sm text-muted">
        La foto principal es la que se ve en el catálogo. Los cambios de esta sección se
        guardan al instante.
      </p>

      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false)
        }}
        onDrop={handleDrop}
        className={`flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-center transition ${
          dragging ? 'border-brand-500 bg-brand-500/5' : 'border-line hover:border-ink/40'
        } ${busy || full ? 'pointer-events-none opacity-50' : 'cursor-pointer'}`}
      >
        <AdminIcon name="image" className="h-7 w-7 text-muted" />
        <span className="text-sm font-medium">
          {busy
            ? 'Procesando...'
            : full
              ? 'Llegaste al máximo de fotos'
              : 'Arrastra tus fotos aquí o haz clic para elegirlas'}
        </span>
        <span className="text-xs text-muted">
          JPG, PNG o WEBP · hasta {MAX_SIZE_MB} MB cada una
        </span>
        <input
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          onChange={handleInput}
          disabled={busy || full}
          className="hidden"
        />
      </label>

      {error && (
        <p
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      {images.length === 0 ? (
        <p className="mt-4 text-sm text-muted">Este producto aún no tiene fotos.</p>
      ) : (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {images.map((image, index) => (
            <div
              key={image.id}
              className={`overflow-hidden rounded-xl border bg-white ${
                image.main
                  ? 'border-brand-500 shadow-[0_0_14px_rgba(245,154,35,0.35)]'
                  : 'border-line'
              }`}
            >
              <div className="relative aspect-square bg-linear-to-b from-white to-slate-100">
                <img
                  src={imageSrc(image.url)}
                  alt={`Foto ${index + 1}`}
                  className="h-full w-full object-contain p-1"
                />
                {image.main && (
                  <span className="absolute left-1.5 top-1.5 rounded-md bg-brand-500 px-2 py-0.5 text-xs font-bold text-black">
                    Principal
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1 p-2">
                <button
                  type="button"
                  onClick={() => move(index, -1)}
                  disabled={busy || index === 0}
                  aria-label="Mover a la izquierda"
                  className={smallButton}
                >
                  ←
                </button>
                <button
                  type="button"
                  onClick={() => move(index, 1)}
                  disabled={busy || index === images.length - 1}
                  aria-label="Mover a la derecha"
                  className={smallButton}
                >
                  →
                </button>
                {!image.main && (
                  <button
                    type="button"
                    onClick={() =>
                      run(() => setMainImage(productId, image.id), 'Foto principal actualizada')
                    }
                    disabled={busy}
                    className={smallButton}
                  >
                    Principal
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(image)}
                  disabled={busy}
                  aria-label="Eliminar foto"
                  className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg border border-red-300 bg-white text-red-700 transition hover:bg-red-50 disabled:opacity-40"
                >
                  <AdminIcon name="trash" className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
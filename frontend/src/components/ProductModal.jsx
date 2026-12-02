import { useEffect, useState } from 'react'
import { getProductBySlug } from '../api/productApi'
import { STORE_NAME, whatsappLink } from '../config'
import { formatPrice, imageSrc } from '../utils/format'
import WhatsAppButton from './WhatsappButton'
import AddToSetupButton from './AddToSetupButton'
const OPTION_LABELS = {
  COLOR: 'Color',
  STORAGE: 'Almacenamiento',
  RAM: 'RAM',
  SIZE: 'Tamaño',
  OTHER: 'Otras opciones',
}

export default function ProductModal({ slug, onClose }) {
  const [result, setResult] = useState({ slug: null, product: null, error: false })
  const [activeImage, setActiveImage] = useState(0)
  const [selected, setSelected] = useState({})

  const loading = result.slug !== slug
  const error = !loading && result.error
  const product = result.product

  // Pide el detalle del producto
  useEffect(() => {
    let ignore = false

    getProductBySlug(slug)
      .then((data) => {
        if (!ignore) setResult({ slug, product: data, error: false })
      })
      .catch(() => {
        if (!ignore) setResult({ slug, product: null, error: true })
      })

    return () => {
      ignore = true
    }
  }, [slug])

  // Cierra con Escape y bloquea el scroll de la página de fondo
  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  function toggleOption(type, value) {
    setSelected((prev) => {
      const next = { ...prev }
      if (next[type] === value) delete next[type]
      else next[type] = value
      return next
    })
  }

  function buildWhatsappLink() {
    const lines = [
      `Hola ${STORE_NAME}, me interesa este producto:`,
      `${product.name} (${formatPrice(product.price)})`,
    ]
    Object.entries(selected).forEach(([type, value]) => {
      lines.push(`${OPTION_LABELS[type] ?? type}: ${value}`)
    })
    lines.push(`${window.location.origin}/catalogo?producto=${product.slug}`)
    lines.push('¿Está disponible?')
    return whatsappLink(lines.join('\n'))
  }

  // Foto principal primero; el resto conserva el orden de la galería
  const images = product
    ? [...product.images].sort((a, b) => Number(b.main) - Number(a.main))
    : []
  const mainSrc = imageSrc(images[activeImage]?.url)

  // Agrupa las opciones por tipo: { COLOR: [...], STORAGE: [...] }
  const optionGroups = (product?.options ?? []).reduce((groups, option) => {
    ;(groups[option.type] ??= []).push(option)
    return groups
  }, {})

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={product?.name ?? 'Detalle del producto'}
        className="glass glass-strong relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl shadow-2xl"
      >
        <div className="neon-line" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
          className="absolute right-3 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted hover:text-ink"
        >
          ✕
        </button>

        {loading && <p className="p-8 text-muted">Cargando...</p>}

        {error && (
          <p className="p-8 text-red-700">
            No encontramos este producto. Puede que ya no esté disponible.
          </p>
        )}

        {!loading && !error && product && (
          <div className="grid gap-6 p-6 md:grid-cols-2">
            {/* Galería */}
            <div>
              <div className="aspect-square overflow-hidden rounded-xl border border-line bg-linear-to-b from-white to-slate-100">
                {mainSrc ? (
                  <img
                    src={mainSrc}
                    alt={product.name}
                    className="h-full w-full object-contain p-4"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted">
                    Sin imagen
                  </div>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto">
                  {images.map((img, index) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImage(index)}
                      aria-label={`Ver foto ${index + 1}`}
                      className={`h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 bg-white ${
                        index === activeImage
                          ? 'border-brand-500 shadow-[0_0_10px_rgba(245,154,35,0.5)]'
                          : 'border-line hover:border-ink/40'
                      }`}
                    >
                      <img
                        src={imageSrc(img.url)}
                        alt=""
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Información */}
            <div>
              <p className="font-mono text-xs uppercase tracking-wider text-accent-700">
                {product.brand ? `${product.brand.name} · ` : ''}
                {product.category.name}
              </p>
              <h2 className="mt-1 pr-10 text-2xl font-bold tracking-tight">{product.name}</h2>
              <p className="mt-2 font-mono text-3xl font-bold text-ink">
                {formatPrice(product.price)}
              </p>

              {product.description && (
                <p className="mt-4 whitespace-pre-line text-sm text-ink/75">
                  {product.description}
                </p>
              )}

              {/* Opciones */}
              {Object.entries(optionGroups).map(([type, options]) => (
                <div key={type} className="mt-5">
                  <p className="mb-2 text-sm font-semibold">
                    {OPTION_LABELS[type] ?? type}
                    {selected[type] && (
                      <span className="ml-2 font-normal text-muted">{selected[type]}</span>
                    )}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {options.map((option) => {
                      const isSelected = selected[type] === option.value
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => toggleOption(type, option.value)}
                          aria-pressed={isSelected}
                          title={option.value}
                          className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                            isSelected
                              ? 'border-ink bg-ink text-white shadow-[inset_0_-2px_0_#f59a23]'
                              : 'border-line bg-white/70 text-ink hover:border-ink/40'
                          }`}
                        >
                          {type === 'COLOR' && option.hexColor && (
                            <span
                              className="h-4 w-4 rounded-full border border-white/60 ring-1 ring-black/20"
                              style={{ backgroundColor: option.hexColor }}
                            />
                          )}
                          {option.value}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}

              {/* Ficha técnica */}
              {product.specs.length > 0 && (
                <div className="mt-6">
                  <h3 className="mb-2 font-mono text-xs uppercase tracking-widest text-accent-700">
                    <span className="text-accent-500">//</span> ficha técnica
                  </h3>
                  <dl className="divide-y divide-line rounded-xl border border-line bg-white/60 text-sm">
                    {product.specs.map((spec, index) => (
                      <div key={index} className="flex justify-between gap-4 px-3 py-2">
                        <dt className="text-muted">{spec.label}</dt>
                        <dd className="text-right font-mono">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

                            <AddToSetupButton product={product} options={selected} className="mt-6" />
              <WhatsAppButton href={buildWhatsappLink()} className="mt-3 w-full" />
              <p className="mt-2 text-center text-xs text-muted">
                Producto nuevo y con garantía · Envíos a todo el país
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
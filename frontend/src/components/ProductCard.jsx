import { useSetup } from '../setup/useSetup'
import { formatPrice, imageSrc } from '../utils/format'

export default function ProductCard({ product, onSelect }) {
  const { addItem } = useSetup()
  const src = imageSrc(product.mainImageUrl)

  return (
    <article className="glass glass-card card-lift group overflow-hidden">
      <button
        type="button"
        onClick={() => onSelect(product.slug)}
        aria-label={`Ver ${product.name}`}
        className="absolute inset-0 z-10 cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      />

      <div className="relative aspect-[4/3] overflow-hidden border-b border-line/70 bg-linear-to-b from-white to-slate-100">
        {src ? (
          <img
            src={src}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted">
            Sin imagen
          </div>
        )}

        {product.featured && (
          <span className="absolute left-2 top-2 rounded-md bg-brand-500 px-2 py-0.5 font-mono text-xs font-bold text-black shadow-[0_0_12px_rgba(245,154,35,0.55)]">
            ★ Destacado
          </span>
        )}
      </div>

      <div className="p-4">
        <p className="font-mono text-xs uppercase tracking-wider text-accent-700">
          {product.brandName ? `${product.brandName} · ` : ''}
          {product.categoryName}
        </p>
        <h3 className="mt-1 line-clamp-2 min-h-[2.75rem] font-semibold leading-snug">
          {product.name}
        </h3>
        <div className="mt-3 flex items-center justify-between gap-2">
          <p className="font-mono text-lg font-bold text-ink">{formatPrice(product.price)}</p>
          <button
            type="button"
            onClick={() => addItem(product)}
            aria-label={`Agregar ${product.name} a mi setup`}
            title="Agregar a mi setup"
            className="relative z-20 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-xl leading-none text-white shadow-[inset_0_-2px_0_#f59a23] transition hover:scale-110 hover:shadow-[inset_0_-2px_0_#f59a23,0_0_14px_rgba(245,154,35,0.7)] active:scale-95"
          >
            +
          </button>
        </div>
      </div>
    </article>
  )
}
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { whatsappLink } from '../config'
import {
  MAX_QTY,
  OPTION_LABELS,
  buildQuoteMessage,
  toCents,
} from '../setup/setupUtils'
import { useSetup } from '../setup/useSetup'
import { formatPrice, imageSrc } from '../utils/format'
import SetupIcon from './SetupIcon'
import WhatsAppButton from './WhatsappButton'

const stepperButton =
  'flex h-8 w-8 items-center justify-center text-lg leading-none hover:bg-panel-2 disabled:opacity-30'

function SetupRow({ item, onQuantity, onRemove }) {
  const src = imageSrc(item.image)
  const options = Object.entries(item.options)

  return (
    <li
      className={`flex gap-3 rounded-xl border border-line bg-white/70 p-3 ${
        item.available ? '' : 'opacity-60'
      }`}
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-line bg-white">
        {src && <img src={src} alt="" className="h-full w-full object-contain" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-mono text-xs uppercase tracking-wider text-accent-700">
          {item.brandName ? `${item.brandName} · ` : ''}
          {item.categoryName}
        </p>
        <p className="line-clamp-2 text-sm font-semibold leading-snug">{item.name}</p>
        {options.length > 0 && (
          <p className="mt-0.5 text-xs text-muted">
            {options.map(([type, value]) => `${OPTION_LABELS[type] ?? type}: ${value}`).join(' · ')}
          </p>
        )}

        {item.available ? (
          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center overflow-hidden rounded-lg border border-line bg-white">
              <button
                type="button"
                aria-label="Quitar una unidad"
                disabled={item.quantity <= 1}
                onClick={() => onQuantity(item.key, item.quantity - 1)}
                className={stepperButton}
              >
                −
              </button>
              <span className="w-8 text-center font-mono text-sm" aria-live="polite">
                {item.quantity}
              </span>
              <button
                type="button"
                aria-label="Agregar una unidad"
                disabled={item.quantity >= MAX_QTY}
                onClick={() => onQuantity(item.key, item.quantity + 1)}
                className={stepperButton}
              >
                +
              </button>
            </div>

            <div className="text-right">
              <p className="font-mono text-sm font-bold">
                {formatPrice((toCents(item.price) * item.quantity) / 100)}
              </p>
              {item.quantity > 1 && (
                <p className="text-xs text-muted">{formatPrice(item.price)} c/u</p>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-2 text-xs font-semibold text-red-700">
            Ya no está disponible. Quítalo de tu setup.
          </p>
        )}
      </div>

      <button
        type="button"
        aria-label={`Quitar ${item.name} del setup`}
        onClick={() => onRemove(item.key)}
        className="self-start text-muted hover:text-ink"
      >
        ✕
      </button>
    </li>
  )
}

export default function SetupDrawer() {
  const {
    open,
    closeSetup,
    items,
    totals,
    customerName,
    setCustomerName,
    setQuantity,
    removeItem,
    clearSetup,
    refreshPrices,
  } = useSetup()
  const closeRef = useRef(null)

  // Al abrir: actualiza precios, bloquea el scroll de fondo y atiende la tecla Esc
  useEffect(() => {
    if (!open) return

    refreshPrices()
    closeRef.current?.focus()

    function handleKey(e) {
      if (e.key === 'Escape') closeSetup()
    }
    document.addEventListener('keydown', handleKey)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previousOverflow
    }
  }, [open, closeSetup, refreshPrices])

  if (!open) return null

  const hasItems = items.length > 0
  const message = buildQuoteMessage({
    items: totals.available,
    name: customerName,
    totalCents: totals.cents,
  })

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeSetup()
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mi setup"
        className="drawer-in glass glass-strong flex h-full w-full max-w-md flex-col shadow-2xl"
      >
        <div className="neon-line" />

        <header className="flex items-start justify-between gap-4 p-5 pb-3">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent-700">
              <span className="text-accent-500">//</span> cotizador
            </p>
            <h2 className="text-2xl font-bold tracking-tight">Mi setup</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={closeSetup}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-muted hover:text-ink"
          >
            ✕
          </button>
        </header>

        {!hasItems ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-accent-400">
              <SetupIcon className="h-8 w-8" />
            </span>
            <p className="text-lg font-semibold">Aún no has agregado productos</p>
            <p className="text-sm text-muted">
              Elige los componentes que quieras y te armamos la cotización de tu setup.
            </p>
            <Link to="/catalogo" onClick={closeSetup} className="btn-primary">
              Explorar catálogo
            </Link>
          </div>
        ) : (
          <>
            <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-2">
              {items.map((item) => (
                <SetupRow
                  key={item.key}
                  item={item}
                  onQuantity={setQuantity}
                  onRemove={removeItem}
                />
              ))}
            </ul>

            <div className="space-y-4 border-t border-line p-5">
              <div>
                <label htmlFor="setup-name" className="mb-1 block text-sm text-muted">
                  Tu nombre (opcional)
                </label>
                <input
                  id="setup-name"
                  maxLength={60}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Para saber a quién responder"
                  className="w-full rounded-xl border border-line bg-white/80 px-3 py-2.5 text-sm placeholder:text-muted focus:border-ink focus:outline-none focus:ring-2 focus:ring-accent-400/40"
                />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">
                  Total · {totals.count} {totals.count === 1 ? 'producto' : 'productos'}
                </span>
                <span className="font-mono text-3xl font-bold">
                  {formatPrice(totals.cents / 100)}
                </span>
              </div>

              <p className="text-xs text-muted">
                Precios referenciales. Te confirmamos disponibilidad y envío por WhatsApp.
              </p>

              {totals.available.length > 0 ? (
                <WhatsAppButton href={whatsappLink(message)} className="w-full">
                  Enviar cotización por WhatsApp
                </WhatsAppButton>
              ) : (
                <p className="text-sm text-red-700">
                  Ningún producto de tu setup está disponible.
                </p>
              )}

              <div className="flex justify-between text-sm">
                <Link
                  to="/catalogo"
                  onClick={closeSetup}
                  className="font-medium hover:underline"
                >
                  + Seguir agregando
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('¿Vaciar tu setup?')) clearSetup()
                  }}
                  className="text-muted hover:text-ink"
                >
                  Vaciar setup
                </button>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
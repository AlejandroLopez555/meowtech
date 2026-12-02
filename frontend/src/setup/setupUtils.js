import { STORE_NAME } from '../config'
import { formatPrice } from '../utils/format'

export const STORAGE_KEY = 'meowtech_setup_v1'
export const MAX_LINES = 20
export const MAX_QTY = 10

export const OPTION_LABELS = {
  COLOR: 'Color',
  STORAGE: 'Almacenamiento',
  RAM: 'RAM',
  SIZE: 'Tamaño',
  OTHER: 'Otras opciones',
}

// El dinero se suma en centavos (enteros) para evitar errores de redondeo
export function toCents(price) {
  return Math.round(Number(price) * 100)
}

// Un mismo producto con otro color es una línea distinta
export function itemKey(productId, options) {
  const parts = Object.entries(options)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([type, value]) => `${type}=${value}`)
  return `${productId}|${parts.join(';')}`
}

// Acepta tanto el producto liviano de las tarjetas como el detalle del modal
export function toSetupItem(product, options = {}) {
  const image =
    product.mainImageUrl ??
    [...(product.images ?? [])].sort((a, b) => Number(b.main) - Number(a.main))[0]?.url ??
    null

  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    brandName: product.brandName ?? product.brand?.name ?? null,
    categoryName: product.categoryName ?? product.category?.name ?? '',
    price: Number(product.price),
    image,
    options,
  }
}

// Lo guardado en el navegador se puede editar a mano, así que se valida todo
export function loadSetup() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { items: [], name: '' }

    const data = JSON.parse(raw)
    const list = Array.isArray(data.items) ? data.items : []

    const items = list
      .filter(
        (i) =>
          i &&
          typeof i.key === 'string' &&
          typeof i.slug === 'string' &&
          Number.isFinite(Number(i.price)),
      )
      .slice(0, MAX_LINES)
      .map((i) => ({
        key: i.key,
        productId: i.productId,
        slug: i.slug,
        name: String(i.name ?? ''),
        brandName: i.brandName ?? null,
        categoryName: String(i.categoryName ?? ''),
        price: Number(i.price),
        image: typeof i.image === 'string' ? i.image : null,
        options: i.options && typeof i.options === 'object' ? i.options : {},
        quantity: Math.min(MAX_QTY, Math.max(1, parseInt(i.quantity, 10) || 1)),
        available: i.available !== false,
      }))

    return { items, name: typeof data.name === 'string' ? data.name.slice(0, 60) : '' }
  } catch {
    return { items: [], name: '' }
  }
}

export function saveSetup(items, name) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, name }))
  } catch {
    // Sin almacenamiento disponible: el setup solo dura mientras la página esté abierta
  }
}

export function buildQuoteMessage({ items, name, totalCents }) {
  const lines = [`Hola ${STORE_NAME}, quiero cotizar este setup:`]
  if (name.trim()) lines.push(`Cliente: ${name.trim()}`)
  lines.push('')

  items.forEach((item, index) => {
    const options = Object.entries(item.options)
      .map(([type, value]) => `${OPTION_LABELS[type] ?? type}: ${value}`)
      .join(', ')
    const shortName = item.name.length > 70 ? `${item.name.slice(0, 67)}...` : item.name
    const title = options ? `${shortName} (${options})` : shortName
    const lineTotal = (toCents(item.price) * item.quantity) / 100

    lines.push(
      `${index + 1}. ${title} - ${item.quantity} x ${formatPrice(item.price)} = ${formatPrice(lineTotal)}`,
    )
  })

  lines.push('')
  lines.push(`TOTAL: ${formatPrice(totalCents / 100)}`)
  lines.push('Precios sujetos a confirmación de disponibilidad.')
  lines.push('¿Me confirman disponibilidad y envío?')
  return lines.join('\n')
}
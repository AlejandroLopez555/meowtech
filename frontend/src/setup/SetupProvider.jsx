import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { getProductBySlug } from '../api/productApi'
import { SetupContext } from './SetupContext'
import {
  MAX_LINES,
  MAX_QTY,
  itemKey,
  loadSetup,
  saveSetup,
  toCents,
  toSetupItem,
} from './setupUtils'

export default function SetupProvider({ children }) {
  const [initial] = useState(loadSetup)
  const [items, setItems] = useState(initial.items)
  const [customerName, setCustomerName] = useState(initial.name)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState(null)

  // Copia siempre actualizada de la lista, para leerla dentro de funciones estables
  const itemsRef = useRef(items)

  useEffect(() => {
    itemsRef.current = items
    saveSetup(items, customerName)
  }, [items, customerName])

  // Los avisos desaparecen solos
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 2400)
    return () => clearTimeout(timer)
  }, [toast])

  const openSetup = useCallback(() => setOpen(true), [])
  const closeSetup = useCallback(() => setOpen(false), [])

  // Devuelve true si el producto se agregó
  const addItem = useCallback((product, options = {}) => {
    const next = toSetupItem(product, options)
    const key = itemKey(next.productId, next.options)
    const existing = itemsRef.current.find((i) => i.key === key)

    if (!existing && itemsRef.current.length >= MAX_LINES) {
      setToast({
        id: Date.now(),
        kind: 'warn',
        text: `Tu setup ya tiene ${MAX_LINES} productos distintos`,
      })
      return false
    }
    if (existing && existing.quantity >= MAX_QTY) {
      setToast({
        id: Date.now(),
        kind: 'warn',
        text: `Máximo ${MAX_QTY} unidades por producto`,
      })
      return false
    }

    setItems((prev) => {
      if (prev.some((i) => i.key === key)) {
        return prev.map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(MAX_QTY, i.quantity + 1), price: next.price, available: true }
            : i,
        )
      }
      return [...prev, { ...next, key, quantity: 1, available: true }]
    })
    setToast({ id: Date.now(), kind: 'ok', text: `${next.name} agregado a tu setup` })
    return true
  }, [])

  const setQuantity = useCallback((key, quantity) => {
    const safe = Math.min(MAX_QTY, Math.max(1, Math.trunc(quantity) || 1))
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: safe } : i)))
  }, [])

  const removeItem = useCallback((key) => {
    setItems((prev) => prev.filter((i) => i.key !== key))
  }, [])

  const clearSetup = useCallback(() => setItems([]), [])

  // Vuelve a pedir cada producto para actualizar precio y disponibilidad
  const refreshPrices = useCallback(async () => {
    const slugs = [...new Set(itemsRef.current.map((i) => i.slug))]
    if (slugs.length === 0) return

    const results = await Promise.allSettled(slugs.map((slug) => getProductBySlug(slug)))

    const fresh = new Map()
    results.forEach((result, index) => {
      if (result.status === 'fulfilled') fresh.set(slugs[index], result.value)
      else if (result.reason?.response?.status === 404) fresh.set(slugs[index], null)
      // Cualquier otro error (sin conexión, por ejemplo): se deja el item como está
    })
    if (fresh.size === 0) return

    setItems((prev) =>
      prev.map((item) => {
        if (!fresh.has(item.slug)) return item
        const product = fresh.get(item.slug)
        if (!product) return { ...item, available: false }

        const patch = toSetupItem(product, item.options)
        return {
          ...item,
          name: patch.name,
          price: patch.price,
          image: patch.image,
          brandName: patch.brandName,
          categoryName: patch.categoryName,
          available: true,
        }
      }),
    )
  }, [])

  const totals = useMemo(() => {
    const available = items.filter((i) => i.available)
    return {
      available,
      count: available.reduce((sum, i) => sum + i.quantity, 0),
      cents: available.reduce((sum, i) => sum + toCents(i.price) * i.quantity, 0),
    }
  }, [items])

  const value = useMemo(
    () => ({
      items,
      totals,
      customerName,
      setCustomerName,
      open,
      toast,
      openSetup,
      closeSetup,
      addItem,
      setQuantity,
      removeItem,
      clearSetup,
      refreshPrices,
    }),
    [
      items,
      totals,
      customerName,
      open,
      toast,
      openSetup,
      closeSetup,
      addItem,
      setQuantity,
      removeItem,
      clearSetup,
      refreshPrices,
    ],
  )

  return <SetupContext.Provider value={value}>{children}</SetupContext.Provider>
}
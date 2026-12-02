import { useEffect, useRef, useState } from 'react'
import { useSetup } from '../setup/useSetup'

export default function AddToSetupButton({ product, options = {}, className = '' }) {
  const { addItem } = useSetup()
  const [added, setAdded] = useState(false)
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  function handleClick() {
    if (addItem(product, options)) {
      setAdded(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAdded(false), 1400)
    }
  }

  return (
    <button type="button" onClick={handleClick} className={`btn-primary w-full ${className}`}>
      {added ? '✓ Agregado a tu setup' : '+ Agregar a mi setup'}
    </button>
  )
}
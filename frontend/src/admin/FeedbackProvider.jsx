import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FeedbackContext } from './FeedbackContext'

export default function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [dialog, setDialog] = useState(null)
  const nextId = useRef(0)
  const resolver = useRef(null)
  const cancelRef = useRef(null)

  const toast = useCallback((text, kind = 'success') => {
    const id = ++nextId.current
    setToasts((prev) => [...prev.slice(-2), { id, text, kind }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3500)
  }, [])

  // Devuelve una promesa: true si el usuario confirma, false si cancela
  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve
        setDialog(options)
      }),
    [],
  )

  const answer = useCallback((result) => {
    resolver.current?.(result)
    resolver.current = null
    setDialog(null)
  }, [])

  useEffect(() => {
    if (!dialog) return
    cancelRef.current?.focus()

    function handleKey(e) {
      if (e.key === 'Escape') answer(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [dialog, answer])

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])

  return (
    <FeedbackContext.Provider value={value}>
      {children}

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-60 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <p
            key={t.id}
            role="status"
            className={`reveal pointer-events-auto flex max-w-md items-center gap-3 rounded-xl border bg-white px-4 py-3 text-sm font-medium shadow-xl ${
              t.kind === 'error' ? 'border-red-300 text-red-800' : 'border-line text-ink'
            }`}
          >
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                t.kind === 'error'
                  ? 'bg-red-500'
                  : 'bg-brand-500 shadow-[0_0_8px_rgba(245,154,35,0.9)]'
              }`}
            />
            {t.text}
          </p>
        ))}
      </div>

      {dialog && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) answer(false)
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="glass glass-strong w-full max-w-sm rounded-2xl p-6 shadow-2xl"
          >
            <h2 id="confirm-title" className="text-lg font-bold">
              {dialog.title}
            </h2>
            <p id="confirm-message" className="mt-2 whitespace-pre-line text-sm text-muted">
              {dialog.message}
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                ref={cancelRef}
                type="button"
                onClick={() => answer(false)}
                className="btn-outline"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => answer(true)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold text-white transition ${
                  dialog.danger ? 'bg-red-600 hover:bg-red-700' : 'bg-ink hover:bg-black'
                }`}
              >
                {dialog.confirmLabel ?? 'Aceptar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  )
}
import { useSetup } from '../setup/useSetup'
import { formatPrice } from '../utils/format'
import SetupIcon from './SetupIcon'

export default function SetupDock() {
  const { totals, open, openSetup, toast } = useSetup()

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {toast && !open && (
        <p
          key={toast.id}
          role="status"
          className={`reveal glass glass-strong max-w-xs rounded-xl px-4 py-2 text-sm font-medium ${
            toast.kind === 'warn' ? 'text-red-700' : 'text-ink'
          }`}
        >
          {toast.text}
        </p>
      )}

      {totals.count > 0 && !open && (
        <button
          type="button"
          onClick={openSetup}
          className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink py-2.5 pl-4 pr-5 text-white shadow-xl ring-1 ring-brand-500/60 transition hover:-translate-y-0.5 hover:ring-brand-500"
        >
          <SetupIcon className="h-5 w-5 text-brand-500" />
          <span className="text-sm font-semibold">Mi setup</span>
          <span className="font-mono text-sm text-white/80">
            {totals.count} · {formatPrice(totals.cents / 100)}
          </span>
        </button>
      )}
    </div>
  )
}
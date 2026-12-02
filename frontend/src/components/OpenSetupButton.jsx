import { useSetup } from '../setup/useSetup'
import SetupIcon from './SetupIcon'

export default function OpenSetupButton({ className = 'btn-primary', children = 'Armar mi setup' }) {
  const { openSetup, totals } = useSetup()

  return (
    <button type="button" onClick={openSetup} className={className}>
      <SetupIcon />
      {children}
      {totals.count > 0 && (
        <span className="rounded-full bg-brand-500 px-2 font-mono text-xs font-bold text-black">
          {totals.count}
        </span>
      )}
    </button>
  )
}
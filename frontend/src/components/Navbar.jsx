import { Link, NavLink } from 'react-router-dom'
import logo from '../assets/meowtech-logo.png'
import { STORE_NAME } from '../config'
import { useSetup } from '../setup/useSetup'
import SetupIcon from './SetupIcon'

const linkClass = ({ isActive }) =>
  `relative px-2 py-2 text-sm font-medium transition-colors sm:px-3 sm:text-base ${
    isActive
      ? 'text-white after:absolute after:inset-x-2 after:-bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-500 after:shadow-[0_0_8px_rgba(245,154,35,0.9)] sm:after:inset-x-3'
      : 'text-white/60 hover:text-white'
  }`

const homeLinkClass = (state) => `${linkClass(state)} hidden sm:block`

export default function Navbar() {
  const { totals, openSetup } = useSetup()

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-1.5">
        <Link
          to="/"
          className="flex items-center gap-3"
          aria-label={`${STORE_NAME} - Inicio`}
        >
          <img
            src={logo}
            alt=""
            className="h-14 w-14 object-contain drop-shadow-[0_0_12px_rgba(245,154,35,0.35)] sm:h-16 sm:w-16"
          />
          <span className="hidden font-mono text-xl font-bold tracking-tight md:inline">
            {STORE_NAME}
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <NavLink to="/" end className={homeLinkClass}>
            Inicio
          </NavLink>
          <NavLink to="/catalogo" className={linkClass}>
            Catálogo
          </NavLink>
          <NavLink to="/contacto" className={linkClass}>
            Contacto
          </NavLink>

          <button
            type="button"
            onClick={openSetup}
            aria-label={`Abrir mi setup, ${totals.count} productos`}
            className="ml-1 flex items-center gap-2 rounded-lg border border-white/20 px-3 py-2 text-sm font-medium transition hover:border-brand-500 hover:shadow-[0_0_12px_rgba(245,154,35,0.5)] sm:ml-2"
          >
            <SetupIcon className="h-5 w-5 text-brand-500" />
            <span className="hidden sm:inline">Mi setup</span>
            {totals.count > 0 && (
              <span className="min-w-5 rounded-full bg-brand-500 px-1.5 text-center font-mono text-xs font-bold text-black">
                {totals.count}
              </span>
            )}
          </button>
        </div>
      </nav>
      <div className="neon-line" />
    </header>
  )
}
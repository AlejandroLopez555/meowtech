import { Link } from 'react-router-dom'
import logo from '../assets/meowtech-logo.png'
import { LOCATION, STORE_NAME, WHATSAPP_DISPLAY } from '../config'
import SocialLinks from './SocialLinks'

const NAV = [
  { to: '/', label: 'Inicio' },
  { to: '/catalogo', label: 'Catálogo' },
  { to: '/contacto', label: 'Contacto' },
]

function Title({ children }) {
  return (
    <p className="mb-3 font-mono text-xs uppercase tracking-widest text-accent-400">
      // {children}
    </p>
  )
}

export default function Footer() {
  return (
    <footer className="mt-10 bg-ink text-white/60">
      <div className="neon-line" />

      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <img
            src={logo}
            alt={STORE_NAME}
            className="mb-3 h-20 w-20 object-contain drop-shadow-[0_0_14px_rgba(245,154,35,0.3)]"
          />
          <p>Tienda en línea. Productos nuevos y con garantía.</p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-xs text-white/80">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-accent-400" />
            </span>
            atención por WhatsApp
          </p>
        </div>

        <div>
          <Title>navegación</Title>
          <ul className="space-y-2">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="link-underline pb-0.5">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <Title>ubicación</Title>
          <p>{LOCATION}</p>
          <p className="mt-1">Envíos a todo el país</p>
        </div>

        <div>
          <Title>síguenos</Title>
          <SocialLinks />
          <p className="mt-4 font-mono text-xs text-white/50">WhatsApp: {WHATSAPP_DISPLAY}</p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 font-mono text-xs text-white/40">
          <p>
            © {new Date().getFullYear()} {STORE_NAME}. Todos los derechos reservados.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="group flex items-center gap-2 text-white/60 transition hover:text-white"
          >
            Volver arriba
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 transition group-hover:border-brand-500 group-hover:shadow-[0_0_10px_rgba(245,154,35,0.6)]">
              <span className="transition-transform group-hover:-translate-y-0.5">↑</span>
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
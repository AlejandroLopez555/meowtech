import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import AdminIcon from '../admin/AdminIcon'
import FeedbackProvider from '../admin/FeedbackProvider'
import logo from '../assets/meowtech-logo.png'
import { useAuth } from '../auth/useAuth'
import { STORE_NAME } from '../config'

const NAV = [
  { to: '/admin', label: 'Panel', icon: 'panel', end: true },
  { to: '/admin/productos', label: 'Productos', icon: 'products' },
  { to: '/admin/categorias', label: 'Categorías', icon: 'categories' },
  { to: '/admin/marcas', label: 'Marcas', icon: 'brands' },
]

const navClass = ({ isActive }) =>
  `relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-white/10 text-white before:absolute before:-left-3 before:bottom-2 before:top-2 before:w-1 before:rounded-full before:bg-brand-500 before:shadow-[0_0_10px_rgba(245,154,35,0.9)]'
      : 'text-white/60 hover:bg-white/5 hover:text-white'
  }`

function Sidebar({ user, onNavigate, onLogout }) {
  return (
    <div className="flex h-full flex-col bg-ink text-white">
      <div className="neon-line" />

      <Link to="/admin" onClick={onNavigate} className="flex items-center gap-3 px-5 py-5">
        <img
          src={logo}
          alt=""
          className="h-12 w-12 object-contain drop-shadow-[0_0_12px_rgba(245,154,35,0.35)]"
        />
        <div>
          <p className="font-mono text-lg font-bold leading-tight">{STORE_NAME}</p>
          <p className="font-mono text-xs uppercase tracking-widest text-accent-400">admin</p>
        </div>
      </Link>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={onNavigate}
            className={navClass}
          >
            <AdminIcon name={item.icon} />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-3 border-t border-white/10 p-4">
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
        >
          <AdminIcon name="store" />
          Ver tienda
        </a>

        <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 font-bold text-black">
            {user?.username?.[0]?.toUpperCase() ?? 'A'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.username}</p>
            <p className="text-xs text-white/50">Administrador</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Cerrar sesión"
            title="Cerrar sesión"
            className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white"
          >
            <AdminIcon name="logout" />
          </button>
        </div>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return
    function handleKey(e) {
      if (e.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [menuOpen])

  function handleLogout() {
    logout()
    navigate('/admin/login', { replace: true })
  }

  return (
    <FeedbackProvider>
      <div className="min-h-screen bg-[#f5f5f7] text-ink lg:pl-64">
        {/* Barra lateral (escritorio) */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
          <Sidebar user={user} onNavigate={() => {}} onLogout={handleLogout} />
        </aside>

        {/* Barra superior (celular) */}
        <header className="sticky top-0 z-30 bg-ink text-white lg:hidden">
          <div className="flex items-center justify-between px-4 py-2">
            <Link to="/admin" className="flex items-center gap-2">
              <img src={logo} alt="" className="h-10 w-10 object-contain" />
              <span className="font-mono font-bold">{STORE_NAME}</span>
              <span className="font-mono text-xs uppercase tracking-widest text-accent-400">
                admin
              </span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
              className="rounded-lg p-2 hover:bg-white/10"
            >
              <AdminIcon name="menu" className="h-6 w-6" />
            </button>
          </div>
          <div className="neon-line" />
        </header>

        {/* Menú deslizable (celular) */}
        {menuOpen && (
          <div
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm lg:hidden"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMenuOpen(false)
            }}
          >
            <aside className="drawer-left-in h-full w-72 max-w-[85%] shadow-2xl">
              <Sidebar
                user={user}
                onNavigate={() => setMenuOpen(false)}
                onLogout={handleLogout}
              />
            </aside>
          </div>
        )}

        <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
          <Outlet />
        </main>
      </div>
    </FeedbackProvider>
  )
}
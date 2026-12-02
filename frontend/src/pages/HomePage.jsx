import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getCategories, getProducts } from '../api/productApi'
import logo from '../assets/meowtech-logo.png'
import CategoryIcon from '../components/CategoryIcon'
import ProductCard from '../components/ProductCard'
import SectionTitle from '../components/SectionTitle'
import WhatsAppButton from '../components/WhatsappButton'
import { STORE_NAME, whatsappLink } from '../config'
import OpenSetupButton from '../components/OpenSetupButton'
const BENEFITS = [
  { n: '01', title: 'Productos nuevos', text: 'Todo nuestro inventario es nuevo.' },
  {
    n: '02',
    title: 'Con garantía',
    text: 'Compra con la tranquilidad de un producto garantizado.',
  },
  {
    n: '03',
    title: 'Envíos a todo el país',
    text: 'Te lo llevamos a donde estés en El Salvador.',
  },
]

const chipClass =
  'float-slow glass absolute flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-mono text-xs'

export default function HomePage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    getCategories()
      .then((data) => setCategories(data.filter((c) => !c.parentId)))
      .catch(() => {})

    getProducts({ featured: true, size: 4 })
      .then((data) => setFeatured(data.content ?? []))
      .catch(() => {})
  }, [])

  // Desde el Home, abrir un producto lleva al catálogo con el modal abierto
  function openProduct(slug) {
    navigate(`/catalogo?producto=${slug}`)
  }

  return (
    <div className="space-y-20">
      {/* Hero */}
      <section className="reveal glass relative overflow-hidden rounded-3xl">
        <div className="glow-orange pointer-events-none absolute -right-20 -top-20 h-96 w-96" />

        <div className="relative grid items-center gap-8 px-6 py-12 md:grid-cols-[1.2fr_1fr] md:px-12 md:py-16">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3 py-1 font-mono text-xs text-ink">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent-400" />
              tienda en línea · envíos a todo El Salvador
              <span className="cursor-blink text-brand-500">_</span>
            </p>

            <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Arma tu setup con tecnología{' '}
              <span className="mark-orange">nueva y garantizada</span>
            </h1>

            <p className="mt-4 max-w-xl text-muted">
              Monitores, celulares, componentes de PC, TV, tablets, periféricos y más,
              con garantía y envío a donde estés.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
                            <OpenSetupButton />
              <Link to="/catalogo" className="btn-ghost">
                Ver catálogo →
              </Link>
              <WhatsAppButton
                href={whatsappLink(`Hola ${STORE_NAME}, quisiera más información.`)}
              >
                Escríbenos por WhatsApp
              </WhatsAppButton>
            </div>
          </div>

          <div className="relative mx-auto w-56 md:w-72" aria-hidden="true">
            <div className="glow-orange absolute -inset-10" />
            <img src={logo} alt="" className="relative w-full drop-shadow-xl" />

            <span className={`${chipClass} -left-3 top-8`}>
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
              GPU
            </span>
            <span
              className={`${chipClass} -right-3 top-1/3`}
              style={{ animationDelay: '1.4s' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-brand-500" />
              RAM
            </span>
            <span
              className={`${chipClass} bottom-10 left-2`}
              style={{ animationDelay: '2.8s' }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent-400" />
              SSD
            </span>
          </div>
        </div>
      </section>

      {/* Beneficios */}
      <section className="reveal grid gap-4 sm:grid-cols-3" style={{ animationDelay: '0.1s' }}>
        {BENEFITS.map((b) => (
          <div key={b.n} className="glass glass-card p-5">
            <span className="border-b-2 border-brand-500 pb-0.5 font-mono text-xs font-bold">
              {b.n}
            </span>
            <h3 className="mt-3 font-semibold">{b.title}</h3>
            <p className="mt-1 text-sm text-muted">{b.text}</p>
          </div>
        ))}
      </section>

      {/* Categorías */}
      {categories.length > 0 && (
        <section className="reveal" style={{ animationDelay: '0.15s' }}>
          <SectionTitle eyebrow="explora" title="Categorías" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((c) => (
              <Link
                key={c.id}
                to={`/catalogo?category=${c.slug}`}
                className="glass glass-card card-lift group flex flex-col items-center gap-3 px-4 py-6 text-center"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-accent-400 transition group-hover:shadow-[0_0_18px_rgba(245,154,35,0.65)]">
                  <CategoryIcon slug={c.slug} className="h-6 w-6" />
                </span>
                <span className="text-sm font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Destacados */}
      {featured.length > 0 && (
        <section className="reveal" style={{ animationDelay: '0.2s' }}>
          <SectionTitle
            eyebrow="selección"
            title="Productos destacados"
            action={
              <Link to="/catalogo" className="text-sm font-medium hover:underline">
                Ver todo →
              </Link>
            }
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} onSelect={openProduct} />
            ))}
          </div>
        </section>
      )}

      {/* Llamado final */}
      <section className="reveal glass relative overflow-hidden rounded-3xl p-8 text-center sm:p-12">
        <div className="glow-orange pointer-events-none absolute -left-16 -top-16 h-64 w-64" />
        <div className="relative">
          <p className="font-mono text-xs uppercase tracking-widest text-accent-700">
            <span className="text-accent-500">//</span> ¿necesitas ayuda?
          </p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
            ¿No encuentras lo que buscas?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-muted">
            Escríbenos por WhatsApp y te ayudamos a encontrar el producto ideal.
          </p>
          <WhatsAppButton
            href={whatsappLink(`Hola ${STORE_NAME}, estoy buscando un producto.`)}
            className="mt-6"
          >
            Hablar por WhatsApp
          </WhatsAppButton>
        </div>
      </section>
    </div>
  )
}
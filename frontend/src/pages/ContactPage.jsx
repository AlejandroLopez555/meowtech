import {
  FACEBOOK_URL,
  LOCATION,
  STORE_NAME,
  WHATSAPP_DISPLAY,
  whatsappLink,
} from '../config'
import SectionTitle from '../components/SectionTitle'

const STEPS = [
  { n: '01', text: 'Elige tu producto en el catálogo y revisa su ficha técnica.' },
  {
    n: '02',
    text: 'Selecciona las opciones que quieras (color, almacenamiento...) y presiona Consultar por WhatsApp.',
  },
  { n: '03', text: 'Te confirmamos disponibilidad, forma de pago y envío.' },
]

const INFO = [
  {
    title: 'Tienda en línea',
    text: 'Atendemos únicamente en línea. Escríbenos y te ayudamos a elegir el producto ideal.',
  },
  {
    title: 'Envíos a todo el país',
    text: 'Hacemos envíos a todo El Salvador. Coordina los detalles con nosotros por WhatsApp.',
  },
  {
    title: 'Nuevos y con garantía',
    text: 'Todos nuestros productos son nuevos y cuentan con garantía.',
  },
]

function Label({ children }) {
  return (
    <p className="font-mono text-xs uppercase tracking-widest text-accent-700">
      <span className="text-accent-500">//</span> {children}
    </p>
  )
}

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <SectionTitle as="h1" eyebrow="contacto" title="Hablemos" />
      <p className="-mt-3 mb-8 text-muted">
        ¿Te interesa un producto o tienes dudas? Escríbenos y te respondemos lo antes posible.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={whatsappLink(`Hola ${STORE_NAME}, quisiera más información.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="glass glass-card card-lift block overflow-hidden p-6 sm:col-span-2"
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-green-500/20 blur-2xl" />
          <p className="relative font-mono text-xs uppercase tracking-widest text-green-700">
            WhatsApp
          </p>
          <p className="relative mt-1 font-mono text-3xl font-bold">{WHATSAPP_DISPLAY}</p>
          <p className="relative mt-1 text-sm text-muted">
            Es la forma más rápida de contactarnos. Toca aquí para escribirnos.
          </p>
        </a>

        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="glass glass-card card-lift block overflow-hidden p-5"
        >
          <Label>Facebook</Label>
          <p className="mt-1 text-lg font-semibold">{STORE_NAME}</p>
          <p className="mt-1 text-sm text-muted">Síguenos para ver novedades y ofertas.</p>
        </a>

        <div className="glass glass-card p-5">
          <Label>Ubicación</Label>
          <p className="mt-1 text-lg font-semibold">{LOCATION}</p>
          <p className="mt-1 text-sm text-muted">Envíos a todo el país.</p>
        </div>
      </div>

      <section className="mt-14">
        <SectionTitle eyebrow="paso a paso" title="¿Cómo comprar?" />
        <div className="grid gap-4 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="glass glass-card p-5">
              <span className="border-b-2 border-brand-500 pb-0.5 font-mono text-sm font-bold">
                {s.n}
              </span>
              <p className="mt-3 text-sm text-ink/75">{s.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-4 sm:grid-cols-3">
        {INFO.map((item) => (
          <div key={item.title} className="glass glass-card p-5">
            <h3 className="font-semibold">{item.title}</h3>
            <p className="mt-1 text-sm text-muted">{item.text}</p>
          </div>
        ))}
      </section>
    </div>
  )
}
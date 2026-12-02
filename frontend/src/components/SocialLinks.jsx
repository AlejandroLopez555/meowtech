import { FACEBOOK_URL, STORE_NAME, whatsappLink } from '../config'
import { FACEBOOK_PATH, WHATSAPP_PATH } from '../utils/icons'

// Para agregar otra red (Instagram, TikTok...), suma un objeto a esta lista
const SOCIALS = [
  {
    name: 'WhatsApp',
    href: whatsappLink(`Hola ${STORE_NAME}, quisiera más información.`),
    path: WHATSAPP_PATH,
    hover: 'hover:border-[#25D366] hover:bg-[#25D366]',
  },
  {
    name: 'Facebook',
    href: FACEBOOK_URL,
    path: FACEBOOK_PATH,
    hover: 'hover:border-[#1877F2] hover:bg-[#1877F2]',
  },
]

export default function SocialLinks() {
  return (
    <ul className="flex gap-3">
      {SOCIALS.map((s) => (
        <li key={s.name}>
          <a
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={s.name}
            className={`group relative flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/70 transition duration-300 hover:-translate-y-1 hover:text-white ${s.hover}`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 16 16"
              fill="currentColor"
              aria-hidden="true"
              className="h-5 w-5"
            >
              <path d={s.path} />
            </svg>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-white px-2 py-1 text-xs font-semibold text-ink opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100"
            >
              {s.name}
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
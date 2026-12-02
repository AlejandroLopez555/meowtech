import { WHATSAPP_PATH } from '../utils/icons'

export default function WhatsAppButton({
  href,
  children = 'Presiona aquí para consultar',
  className = '',
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`group relative inline-flex min-h-12 items-center justify-center overflow-hidden rounded-lg border border-green-600 bg-white px-8 py-3 font-semibold text-green-700 transition-colors duration-500 hover:bg-green-600 hover:text-white ${className}`}
    >
      <span className="transition-transform duration-500 group-hover:-translate-x-4">
        {children}
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 16 16"
        fill="currentColor"
        aria-hidden="true"
        className="absolute right-5 h-5 w-5 translate-x-3 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100"
      >
        <path d={WHATSAPP_PATH} />
      </svg>
    </a>
  )
}
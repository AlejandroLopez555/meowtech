export const STORE_NAME = 'MeowTech'

// Número con código de país, sin +, espacios ni guiones
export const WHATSAPP_NUMBER = '50377493578'
export const WHATSAPP_DISPLAY = '7749 3578'

export const FACEBOOK_URL = 'https://www.facebook.com/share/1FjBhtja8C/'

export const LOCATION = 'San Salvador Sur, El Salvador'

// Arma el enlace de WhatsApp con un mensaje ya escrito
export function whatsappLink(message = '') {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
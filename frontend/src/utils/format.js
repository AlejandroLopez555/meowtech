// El Salvador usa dólares
export function formatPrice(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value)
}

// Las fotos subidas por el admin vienen como "/uploads/..." (ruta relativa al backend);
// las externas (como las del seeder) ya vienen completas con "https://..."
export function imageSrc(url) {
  if (!url) return null
  return url.startsWith('http') ? url : `${import.meta.env.VITE_API_URL}${url}`
}
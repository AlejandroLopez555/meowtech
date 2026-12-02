// Convierte el error de Axios en una lista de mensajes legibles
export function readApiError(
  err,
  fallback = 'No se pudo completar la acción. Revisa tu conexión e intenta de nuevo.',
) {
  const data = err.response?.data
  if (data?.errors) return Object.values(data.errors)
  if (data?.detail) return [data.detail]
  return [fallback]
}
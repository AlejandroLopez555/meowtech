import api from './client'

export async function getProducts(params = {}) {
  const { data } = await api.get('/api/products', { params })
  return data
}
  export async function getCategories() {
  const { data } = await api.get('/api/categories')
  return data
}

export async function getBrands() {
  const { data } = await api.get('/api/brands')
  return data
}
  export async function getProductBySlug(slug) {
  const { data } = await api.get(`/api/products/${encodeURIComponent(slug)}`)
  return data
}
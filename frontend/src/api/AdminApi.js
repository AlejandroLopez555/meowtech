import api from './client'

export async function getAdminProducts(params = {}) {
  const { data } = await api.get('/api/admin/products', { params })
  return data
}

export async function deleteProduct(id) {
  await api.delete(`/api/admin/products/${id}`)
}
export async function getAdminProduct(id) {
  const { data } = await api.get(`/api/admin/products/${id}`)
  return data
}

export async function createProduct(body) {
  const { data } = await api.post('/api/admin/products', body)
  return data
}

export async function updateProduct(id, body) {
  const { data } = await api.put(`/api/admin/products/${id}`, body)
  return data
}
export async function uploadImages(productId, files) {
  const formData = new FormData()
  files.forEach((file) => formData.append('files', file))
  const { data } = await api.post(`/api/admin/products/${productId}/images`, formData)
  return data
}

export async function setMainImage(productId, imageId) {
  const { data } = await api.put(
    `/api/admin/products/${productId}/images/${imageId}/main`,
  )
  return data
}

export async function reorderImages(productId, imageIds) {
  const { data } = await api.put(`/api/admin/products/${productId}/images/order`, {
    imageIds,
  })
  return data
}

export async function deleteImage(productId, imageId) {
  const { data } = await api.delete(
    `/api/admin/products/${productId}/images/${imageId}`,
  )
  return data
}
export async function createCategory(body) {
  const { data } = await api.post('/api/admin/categories', body)
  return data
}

export async function updateCategory(id, body) {
  const { data } = await api.put(`/api/admin/categories/${id}`, body)
  return data
}

export async function deleteCategory(id) {
  await api.delete(`/api/admin/categories/${id}`)
}

export async function createBrand(body) {
  const { data } = await api.post('/api/admin/brands', body)
  return data
}

export async function updateBrand(id, body) {
  const { data } = await api.put(`/api/admin/brands/${id}`, body)
  return data
}

export async function deleteBrand(id) {
  await api.delete(`/api/admin/brands/${id}`)
}
// Cambia solo algunos campos de un producto (por ejemplo, active o featured).
// El backend exige el producto completo, así que primero lo lee y lo vuelve a enviar.
export async function patchProduct(id, changes) {
  const p = await getAdminProduct(id)
  return updateProduct(id, {
    name: p.name,
    description: p.description,
    price: p.price,
    categoryId: p.category.id,
    brandId: p.brand ? p.brand.id : null,
    active: p.active,
    featured: p.featured,
    specs: p.specs.map((s) => ({ label: s.label, value: s.value })),
    options: p.options.map((o) => ({
      type: o.type,
      value: o.value,
      hexColor: o.hexColor ?? null,
    })),
    ...changes,
  })
}
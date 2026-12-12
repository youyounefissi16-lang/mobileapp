import { request } from './client'

export function listProducts() {
  return request('/products')
}

export function getProduct(id) {
  return request(`/products/${id}`)
}

export function createProduct(body, token) {
  return request('/products', { method: 'POST', body, token })
}

export function updateProduct(id, body, token) {
  return request(`/products/${id}`, { method: 'PUT', body, token })
}

export function deleteProduct(id, token) {
  return request(`/products/${id}`, { method: 'DELETE', token })
}

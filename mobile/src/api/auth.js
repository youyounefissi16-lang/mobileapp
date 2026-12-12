import { request } from './client'

export function login({ email, password }) {
  return request('/auth/login', {
    method: 'POST',
    body: { email: email.trim(), password },
  })
}

export function register({ name, email, password }) {
  return request('/auth/register', {
    method: 'POST',
    body: { name: name.trim(), email: email.trim(), password },
  })
}

import axios from 'axios'
import { getApiBaseUrl } from '../config/api'

export class ApiError extends Error {
  constructor(message, status = 0, code = null) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// axios exposes create as a property of its default export.
// eslint-disable-next-line import/no-named-as-default-member
const http = axios.create({
  timeout: 12000,
  headers: { Accept: 'application/json' },
})

// The base URL is read on every request so the Account screen can switch
// between the emulator alias, a LAN IP and a hosted backend without a restart.
http.interceptors.request.use((config) => {
  config.baseURL = getApiBaseUrl()
  return config
})

http.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      const message =
        (data && typeof data === 'object' && data.message) ||
        (typeof data === 'string' && data.trim()) ||
        `Request failed (${status})`
      return Promise.reject(new ApiError(message, status))
    }

    if (error.code === 'ECONNABORTED' || /timeout/i.test(error.message || '')) {
      return Promise.reject(
        new ApiError(
          'The server took too long to respond. Check that the backend is running.',
          0,
          'timeout'
        )
      )
    }

    return Promise.reject(
      new ApiError(
        `Cannot reach the API at ${getApiBaseUrl()}. Is the backend running?`,
        0,
        'network'
      )
    )
  }
)

export async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {}
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  return http.request({
    url: path,
    method,
    data: body,
    headers,
  })
}

export function errorMessage(error) {
  if (error instanceof ApiError) return error.message
  if (error && typeof error.message === 'string' && error.message.trim()) {
    return error.message
  }
  return 'Something went wrong. Please try again.'
}

export function isUnauthorized(error) {
  return error instanceof ApiError && error.status === 401
}

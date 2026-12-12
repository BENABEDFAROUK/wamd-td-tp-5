// The only place that calls fetch(). Adds the JWT and turns every failure into an ApiError.
import { API_URL } from '../config'

export class ApiError extends Error {
  constructor(message, status = 0, details) {
    super(message)
    this.status = status // 0 = the server could not be reached
    this.details = details
  }
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}` // the JWT, for protected requests

  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000) // do not wait forever
  let res
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    })
  } catch {
    throw new ApiError(`Cannot reach the server at ${API_URL}. Is the backend running, and is your phone on the same Wi-Fi as your computer?`, 0)
  } finally {
    clearTimeout(timer)
  }

  let data = null
  try { data = await res.json() } catch { /* empty or not JSON */ }

  if (!res.ok) {
    const e = data?.error // the backend always answers { error: { status, message, details } }
    throw new ApiError(e?.message || `Request failed (${res.status})`, res.status, e?.details)
  }
  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body, token) => request(path, { method: 'POST', body, token }),
  put: (path, body, token) => request(path, { method: 'PUT', body, token }),
  del: (path, token) => request(path, { method: 'DELETE', token }),
}

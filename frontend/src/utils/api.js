import { getStoredToken } from '../state/auth-storage.js'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7165'

export async function apiRequest(path, options = {}) {
  const { token, body, headers, ...rest } = options
  const authToken = token ?? getStoredToken()
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: {
      'Content-Type': 'application/json',
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!response.ok) {
    let message = 'Request failed.'
    try {
      const errorPayload = await response.json()
      message = errorPayload.message ?? message
    } catch {
      // Keep fallback message when payload is not JSON.
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  return response.json()
}

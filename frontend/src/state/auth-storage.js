export const STORAGE_KEY = 'crm-auth'

export function readStoredAuth() {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (!saved) return null

  try {
    return JSON.parse(saved)
  } catch {
    localStorage.removeItem(STORAGE_KEY)
    return null
  }
}

export function writeStoredAuth(auth) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(auth))
}

export function clearStoredAuth() {
  localStorage.removeItem(STORAGE_KEY)
}

export function getStoredToken() {
  return readStoredAuth()?.token ?? null
}

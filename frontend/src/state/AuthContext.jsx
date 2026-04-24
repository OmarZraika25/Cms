import { useMemo, useState } from 'react'
import { apiRequest } from '../utils/api.js'
import AuthContext from './auth-context.js'
import { clearStoredAuth, readStoredAuth, writeStoredAuth } from './auth-storage.js'

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(() => readStoredAuth())

  const login = async (email, password) => {
    const response = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password },
    })

    const nextAuth = {
      token: response.token,
      username: response.username,
      email: response.email,
    }
    writeStoredAuth(nextAuth)
    setAuth(nextAuth)
    return nextAuth
  }

  const signup = async (username, email, password) => {
    const response = await apiRequest('/api/auth/signup', {
      method: 'POST',
      body: { username, email, password },
    })

    const nextAuth = {
      token: response.token,
      username: response.username,
      email: response.email,
    }
    writeStoredAuth(nextAuth)
    setAuth(nextAuth)
    return nextAuth
  }

  const logout = () => {
    clearStoredAuth()
    setAuth(null)
  }

  const value = useMemo(
    () => ({
      user: auth ? { username: auth.username, email: auth.email } : null,
      token: auth?.token ?? null,
      isAuthenticated: Boolean(auth?.token),
      login,
      signup,
      logout,
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

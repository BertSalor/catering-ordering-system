import { createContext, useState, useEffect, useCallback } from 'react'
import authService from '../services/authService'

export const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Re-hydrate profile from the server on first load (in case cached user is stale).
    const token = localStorage.getItem('access_token')
    if (token) {
      authService
        .fetchProfile()
        .then((res) => {
          setUser(res.data)
          localStorage.setItem('user', JSON.stringify(res.data))
        })
        .catch(() => {
          // token invalid/expired - stay logged out
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (username, password) => {
    const loggedInUser = await authService.login(username, password)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const register = useCallback(async (payload) => {
    return authService.register(payload)
  }, [])

  const logout = useCallback(() => {
    authService.logout()
    setUser(null)
  }, [])

  const updateUser = useCallback((updated) => {
    setUser(updated)
  }, [])

  const isAdmin = !!user && (user.role === 'admin')

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, isAdmin, isAuthenticated: !!user }}>
      {children}
    </AuthContext.Provider>
  )
}

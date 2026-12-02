import { useCallback, useMemo, useState } from 'react'
import { login as loginRequest } from '../api/authApi'
import { AuthContext } from './AuthContext'
import { clearSession, getSession, saveSession } from './session'

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(getSession)

  const login = useCallback(async (username, password) => {
    const data = await loginRequest(username, password)
    saveSession(data)
    setSession(data)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    setSession(null)
  }, [])

  const value = useMemo(
    () => ({
      user: session,
      isAuthenticated: Boolean(session),
      login,
      logout,
    }),
    [session, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
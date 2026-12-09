import { useState } from 'react'
import { authService } from '../services/authService'
import { AuthContext } from './useAuth'

export function AuthProvider({ children }) {
  const [staff, setStaff] = useState(() => authService.getCurrentSession())

  const login = async (credentials) => {
    const user = await authService.login(credentials)
    setStaff(user)
    return user
  }

  const logout = async () => {
    await authService.logout()
    setStaff(null)
  }

  return (
    <AuthContext.Provider value={{ staff, isAuthenticated: Boolean(staff), login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

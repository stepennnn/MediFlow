import { createContext, useContext } from 'react'

export const PatientAuthContext = createContext(null)

export function usePatientAuth() {
  const context = useContext(PatientAuthContext)
  if (!context) {
    throw new Error('usePatientAuth harus digunakan di dalam PatientAuthProvider')
  }
  return context
}

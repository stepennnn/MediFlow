import { useState } from 'react'
import { patientPortalService } from '../services/patientPortalService'
import { PatientAuthContext } from './usePatientAuth'

export function PatientAuthProvider({ children }) {
  const [patient, setPatient] = useState(() => patientPortalService.getCurrentSession())

  const login = async (credentials) => {
    const user = await patientPortalService.login(credentials)
    setPatient(user)
    return user
  }

  const register = async (payload) => {
    return patientPortalService.register(payload)
  }

  const updateProfile = async (payload) => {
    const updated = await patientPortalService.updateProfile(patient?.id || 'PAT-01', payload)
    setPatient(updated)
    return updated
  }

  const logout = async () => {
    await patientPortalService.logout()
    setPatient(null)
  }

  return (
    <PatientAuthContext.Provider
      value={{
        patient,
        isPatientAuthenticated: Boolean(patient),
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </PatientAuthContext.Provider>
  )
}

import { Outlet } from 'react-router-dom'
import { PatientFooter } from './PatientFooter'
import { PatientNavbar } from './PatientNavbar'

export function PatientLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-800">
      <PatientNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <PatientFooter />
    </div>
  )
}

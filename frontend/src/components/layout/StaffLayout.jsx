import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { clinicService } from '../../services/clinicService'
import { Sidebar } from './Sidebar'
import { TopHeader } from './TopHeader'

export function StaffLayout() {
  const { staff, logout } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [clinicCounts, setClinicCounts] = useState({ active: 4, total: 5 })

  useEffect(() => {
    let active = true
    clinicService
      .getAll()
      .then((items) => {
        if (!active) return
        setClinicCounts({
          active: items.filter((item) => item.status === 'Aktif').length,
          total: items.length,
        })
      })
      .catch(() => null)
    return () => {
      active = false
    }
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/petugas/login', { replace: true })
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7FB] text-slate-800">
      <Sidebar
        staff={staff}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64 print:pl-0">
        <TopHeader
          staff={staff}
          activeClinicsCount={clinicCounts.active}
          totalClinicsCount={clinicCounts.total}
          onMenuClick={() => setSidebarOpen(true)}
        />
        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}

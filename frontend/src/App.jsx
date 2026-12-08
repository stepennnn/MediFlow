import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { StaffLayout } from './components/layout/StaffLayout'
import { AuthProvider } from './context/AuthContext'
import { useAuth } from './context/useAuth'
import { DashboardPage } from './pages/DashboardPage'
import { DoctorsServicesPage } from './pages/DoctorsServicesPage'
import { LoginPage } from './pages/LoginPage'
import { PatientsPage } from './pages/PatientsPage'
import { QueueLivePage } from './pages/QueueLivePage'
import { ReportsPage } from './pages/ReportsPage'
import { ReservationsPage } from './pages/ReservationsPage'
import { SchedulesPage } from './pages/SchedulesPage'

function ProtectedStaffRoute() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  return <Outlet />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedStaffRoute />}>
            <Route element={<StaffLayout />}>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/antrean" element={<QueueLivePage />} />
              <Route path="/reservasi" element={<ReservationsPage />} />
              <Route path="/dokter-layanan" element={<DoctorsServicesPage />} />
              <Route path="/jadwal" element={<SchedulesPage />} />
              <Route path="/pasien" element={<PatientsPage />} />
              <Route path="/laporan" element={<ReportsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

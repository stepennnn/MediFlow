
import { Suspense, lazy } from 'react'
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { LoadingState } from './components/common/LoadingState'
import { PatientLayout } from './components/layout/PatientLayout'
import { StaffLayout } from './components/layout/StaffLayout'
import { AuthProvider } from './context/AuthContext'
import { PatientAuthProvider } from './context/PatientAuthContext'
import { useAuth } from './context/useAuth'
import { usePatientAuth } from './context/usePatientAuth'

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage }))
)
const DoctorsServicesPage = lazy(() =>
  import('./pages/DoctorsServicesPage').then((m) => ({ default: m.DoctorsServicesPage }))
)
const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
)
const PatientDoctorsPage = lazy(() =>
  import('./pages/PatientDoctorsPage').then((m) => ({ default: m.PatientDoctorsPage }))
)
const PatientLandingPage = lazy(() =>
  import('./pages/PatientLandingPage').then((m) => ({ default: m.PatientLandingPage }))
)
const PatientLoginPage = lazy(() =>
  import('./pages/PatientLoginPage').then((m) => ({ default: m.PatientLoginPage }))
)
const PatientProfilePage = lazy(() =>
  import('./pages/PatientProfilePage').then((m) => ({ default: m.PatientProfilePage }))
)
const PatientQueuePage = lazy(() =>
  import('./pages/PatientQueuePage').then((m) => ({ default: m.PatientQueuePage }))
)
const PatientRegisterPage = lazy(() =>
  import('./pages/PatientRegisterPage').then((m) => ({ default: m.PatientRegisterPage }))
)
const PatientReservationPage = lazy(() =>
  import('./pages/PatientReservationPage').then((m) => ({ default: m.PatientReservationPage }))
)
const PatientTicketPage = lazy(() =>
  import('./pages/PatientTicketPage').then((m) => ({ default: m.PatientTicketPage }))
)
const PatientsPage = lazy(() =>
  import('./pages/PatientsPage').then((m) => ({ default: m.PatientsPage }))
)
const QueueLivePage = lazy(() =>
  import('./pages/QueueLivePage').then((m) => ({ default: m.QueueLivePage }))
)
const ReportsPage = lazy(() =>
  import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage }))
)
const ReservationsPage = lazy(() =>
  import('./pages/ReservationsPage').then((m) => ({ default: m.ReservationsPage }))
)
const SchedulesPage = lazy(() =>
  import('./pages/SchedulesPage').then((m) => ({ default: m.SchedulesPage }))
)

function ProtectedPatientRoute() {
  const { isPatientAuthenticated } = usePatientAuth()
  const location = useLocation()

  if (!isPatientAuthenticated) {
    const targetPath = `${location.pathname}${location.search}`
    return (
      <Navigate
        to={`/login?returnUrl=${encodeURIComponent(targetPath)}`}
        state={{
          returnUrl: targetPath,
          authNotice: 'Silakan masuk terlebih dahulu untuk mengakses halaman ini.',
        }}
        replace
      />
    )
  }

  return <Outlet />
}

function ProtectedStaffRoute() {
  const { isAuthenticated } = useAuth()

  if (!isAuthenticated) {
    return <Navigate to="/petugas/login" replace />
  }

  return <Outlet />
}

function PageLoader() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <LoadingState message="Memuat halaman MediFlow..." rows={4} />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <PatientAuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Halaman pasien */}
              <Route element={<PatientLayout />}>
                <Route path="/" element={<PatientLandingPage />} />
                <Route path="/login" element={<PatientLoginPage />} />
                <Route path="/register" element={<PatientRegisterPage />} />
                <Route path="/antrean" element={<PatientQueuePage />} />
                <Route path="/dokter" element={<PatientDoctorsPage />} />
                <Route element={<ProtectedPatientRoute />}>
                  <Route path="/reservasi" element={<PatientReservationPage />} />
                  <Route path="/tiket" element={<PatientTicketPage />} />
                  <Route path="/tiket/:kode" element={<PatientTicketPage />} />
                  <Route path="/profil" element={<PatientProfilePage />} />
                </Route>
              </Route>

              {/* Login staff */}
              <Route path="/petugas" element={<Navigate to="/petugas/login" replace />} />
              <Route path="/petugas/login" element={<LoginPage />} />

              {/* Halaman internal staff */}
              <Route element={<ProtectedStaffRoute />}>
                <Route element={<StaffLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/petugas/dashboard" element={<DashboardPage />} />
                  <Route path="/petugas/antrean" element={<QueueLivePage />} />
                  <Route path="/petugas/reservasi" element={<ReservationsPage />} />
                  <Route path="/dokter-layanan" element={<DoctorsServicesPage />} />
                  <Route path="/petugas/dokter-layanan" element={<DoctorsServicesPage />} />
                  <Route path="/jadwal" element={<SchedulesPage />} />
                  <Route path="/petugas/jadwal" element={<SchedulesPage />} />
                  <Route path="/pasien" element={<PatientsPage />} />
                  <Route path="/petugas/pasien" element={<PatientsPage />} />
                  <Route path="/laporan" element={<ReportsPage />} />
                  <Route path="/petugas/laporan" element={<ReportsPage />} />
                </Route>
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PatientAuthProvider>
    </AuthProvider>
  )
}

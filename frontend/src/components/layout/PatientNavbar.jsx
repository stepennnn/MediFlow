import { useState } from 'react'
import { LogOut, Menu, UserRound, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'
import { usePatientAuth } from '../../context/usePatientAuth'
import { getInitials } from '../../utils/formatters'
import { Button } from '../common/Button'

export function PatientNavbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { patient, isPatientAuthenticated, logout } = usePatientAuth()
  const { isAuthenticated: isStaffAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isLanding = pathname === '/'
  const isAuthPage = pathname === '/login' || pathname === '/register'

  const navItems = isAuthPage
    ? []
    : isLanding
      ? [
          { label: 'Beranda', to: '/' },
          { label: 'Layanan', to: '/#layanan', isHash: true },
        ]
      : [
          { label: 'Dokter', to: '/dokter' },
          { label: 'Cek Antrean', to: '/antrean' },
        ]

  const handleHashNav = (target) => {
    setMobileOpen(false)
    if (target === '/#layanan') {
      if (pathname !== '/') {
        navigate('/#layanan')
        return
      }
      const el = document.getElementById('layanan')
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }

  const handlePatientLogout = async () => {
    await logout()
    setMobileOpen(false)
    navigate('/')
  }

  const handleProtectedNav = (targetPath) => {
    setMobileOpen(false)
    if (isPatientAuthenticated) {
      navigate(targetPath)
      return
    }
    navigate(`/login?returnUrl=${encodeURIComponent(targetPath)}`, {
      state: {
        returnUrl: targetPath,
        authNotice: 'Silakan masuk terlebih dahulu untuk melanjutkan ke halaman yang Anda pilih.',
      },
    })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3.5 sm:px-8">
        <Link to="/" className="text-lg font-extrabold tracking-tight text-[#0F3567]">
          MediFlow
        </Link>

        {navItems.length > 0 && (
          <nav className="hidden items-center gap-2 md:flex">
            {navItems.map((item) =>
              item.isHash ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleHashNav(item.to)}
                  className="rounded-lg px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-[#F4F7FC] hover:text-[#0F3567]"
                >
                  {item.label}
                </button>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                      isActive
                        ? isLanding
                          ? 'bg-[#EEF3FF] text-[#0F3567]'
                          : 'text-[#0F3567]'
                        : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0F3567]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
        )}

        <div className="hidden items-center gap-4 md:flex">
          {!isPatientAuthenticated && !isAuthPage && (
            <Link
              to={isStaffAuthenticated ? '/dashboard' : '/petugas/login'}
              className="text-xs font-bold text-[#1D5FAD] transition-colors hover:text-[#0F3567]"
            >
              Portal Petugas
            </Link>
          )}

          {isPatientAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 rounded-full bg-[#F4F7FC] py-1 pr-3 pl-1.5 text-xs font-bold text-[#0F3567] transition-colors hover:bg-[#EEF3FF]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0F3567] text-[11px] font-extrabold text-white">
                  {getInitials(patient?.name)}
                </span>
                <span className="max-w-36 truncate">{patient?.name}</span>
              </Link>
              <button
                type="button"
                onClick={handlePatientLogout}
                title="Keluar Akun Pasien"
                aria-label="Keluar Akun Pasien"
                className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                Belum Login
              </span>
              <Link
                to="/login"
                className="text-xs font-bold text-[#0F3567] transition-colors hover:text-[#1D5FAD]"
              >
                Masuk Pasien
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" className="rounded-lg px-4 font-bold">
                  Daftar
                </Button>
              </Link>
              <Link
                to="/login"
                aria-label="Profil Pasien"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F3567] text-white transition-colors hover:bg-[#0c2b52]"
              >
                <UserRound className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu navigasi"
          className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-5 py-4 md:hidden">
          <div className="flex flex-col gap-1.5">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-[#F4F7FC]"
            >
              Beranda
            </Link>
            <button
              type="button"
              onClick={() => handleHashNav('/#layanan')}
              className="rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-[#F4F7FC]"
            >
              Layanan Poliklinik
            </button>
            <Link
              to="/dokter"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-[#F4F7FC]"
            >
              Direktori Dokter
            </Link>
            <button
              type="button"
              onClick={() => handleProtectedNav('/antrean')}
              className="rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-[#F4F7FC]"
            >
              Cek Antrean
            </button>
            <button
              type="button"
              onClick={() => handleProtectedNav('/reservasi')}
              className="rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-[#F4F7FC]"
            >
              Buat Reservasi
            </button>

            <div className="my-2 border-t border-slate-100" />

            {!isPatientAuthenticated && !isAuthPage && (
              <Link
                to={isStaffAuthenticated ? '/dashboard' : '/petugas/login'}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-bold text-[#1D5FAD] hover:bg-[#F4F7FC]"
              >
                Portal Petugas
              </Link>
            )}

            {isPatientAuthenticated ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  to="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-[#F4F7FC] px-3 py-2 text-sm font-bold text-[#0F3567]"
                >
                  <UserRound className="h-4 w-4" />
                  {patient?.name}
                </Link>
                <Button variant="secondary" size="sm" onClick={handlePatientLogout}>
                  Keluar
                </Button>
              </div>
            ) : (
              <div className="space-y-2 pt-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                  Status Akun: Belum Login
                </div>
                <div className="flex items-center gap-2">
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="softBlue" size="sm" className="w-full font-bold">
                      Masuk Pasien
                    </Button>
                  </Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                    <Button variant="primary" size="sm" className="w-full font-bold">
                      Daftar
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

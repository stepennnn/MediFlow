import { useState } from 'react'
import { Activity, LogOut, Menu, UserRound, X } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { usePatientAuth } from '../../context/usePatientAuth'
import { useAuth } from '../../context/useAuth'
import { getInitials } from '../../utils/formatters'
import { Button } from '../common/Button'

export function PatientNavbar() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { patient, isPatientAuthenticated, logout } = usePatientAuth()
  const { isAuthenticated: isStaffAuthenticated } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isLanding = pathname === '/'

  const navItems = isLanding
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

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 backdrop-blur-sm">
      <div className="flex w-full items-center justify-between gap-4 px-6 py-3 lg:px-10 xl:px-12">
        <div className="flex items-center gap-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103766] text-amber-400 shadow-xs">
              <Activity className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#103766]">MediFlow</span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) =>
              item.isHash ? (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleHashNav(item.to)}
                  className="text-sm font-bold text-slate-600 transition-colors hover:text-[#103766]"
                >
                  {item.label}
                </button>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    `text-sm font-bold transition-colors ${
                      isActive ? 'text-[#103766]' : 'text-slate-600 hover:text-[#103766]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to={isStaffAuthenticated ? '/dashboard' : '/petugas/login'}
            className="rounded-lg px-2.5 py-1.5 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#103766]"
          >
            Portal Petugas
          </Link>

          {isPatientAuthenticated ? (
            <div className="flex items-center gap-2">
              <Link
                to="/profil"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pr-3 pl-1.5 text-xs font-bold text-[#103766] transition-colors hover:bg-slate-100"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#103766] text-[11px] font-extrabold text-white">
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
            <>
              <Link
                to="/login"
                className="text-xs font-bold text-slate-700 transition-colors hover:text-[#103766]"
              >
                Masuk Pasien
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm" className="font-bold">
                  Daftar
                </Button>
              </Link>
              <Link
                to="/login"
                aria-label="Profil Pasien"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#103766]"
              >
                <UserRound className="h-4 w-4" />
              </Link>
            </>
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
        <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Beranda
            </Link>
            <button
              type="button"
              onClick={() => handleHashNav('/#layanan')}
              className="rounded-xl px-3 py-2 text-left text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Layanan Poliklinik
            </button>
            <Link
              to="/dokter"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Direktori Dokter
            </Link>
            <Link
              to="/antrean"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Cek Antrean
            </Link>
            <Link
              to="/reservasi"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              Buat Reservasi
            </Link>

            <div className="my-2 border-t border-slate-100" />

            <Link
              to={isStaffAuthenticated ? '/dashboard' : '/petugas/login'}
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-bold text-[#103766] hover:bg-slate-50"
            >
              Portal Petugas
            </Link>

            {isPatientAuthenticated ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <Link
                  to="/profil"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-sm font-bold text-[#103766]"
                >
                  <UserRound className="h-4 w-4" />
                  {patient?.name}
                </Link>
                <Button variant="secondary" size="sm" onClick={handlePatientLogout}>
                  Keluar
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pt-1">
                <Link to="/login" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="secondary" size="sm" className="w-full font-bold">
                    Masuk Pasien
                  </Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="flex-1">
                  <Button variant="primary" size="sm" className="w-full font-bold">
                    Daftar
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}

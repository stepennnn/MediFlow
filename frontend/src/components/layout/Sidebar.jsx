import {
  BarChart3,
  BriefcaseMedical,
  Calendar,
  CalendarCheck2,
  LayoutGrid,
  LogOut,
  SquarePlus,
  Users,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { getInitials } from '../../utils/formatters'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard Ringkasan', icon: LayoutGrid },
  { to: '/petugas/antrean', label: 'Antrean Live', icon: SquarePlus },
  { to: '/petugas/reservasi', label: 'Manajemen Reservasi', icon: CalendarCheck2 },
  { to: '/dokter-layanan', label: 'Data Dokter & Layanan', icon: BriefcaseMedical },
  { to: '/jadwal', label: 'Jadwal Praktik', icon: Calendar },
  { to: '/pasien', label: 'Data Pasien', icon: Users },
  { to: '/laporan', label: 'Laporan', icon: BarChart3 },
]

export function Sidebar({ staff, open, onClose, onLogout }) {
  const content = (
    <div className="flex h-full flex-col bg-[#0F3567] text-slate-100">
      <div className="flex shrink-0 items-center justify-between px-6 pt-6 pb-5">
        <div className="pl-2">
          <span className="block text-lg font-extrabold tracking-tight text-white">MediFlow</span>
          <p className="mt-0.5 text-[11px] leading-tight font-medium text-blue-200/80">
            Portal Staff &amp; Klinis
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Tutup menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3.5 py-2">
        <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-widest text-blue-200/65">
          Operasional Klinik
        </p>
        <nav className="space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-white/15 font-semibold text-white shadow-xs'
                      : 'text-blue-100/85 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-blue-200/80 group-hover:text-white'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      <div className="shrink-0 p-3.5">
        <div className="flex items-center justify-between gap-2.5 rounded-xl bg-[#09244A] px-3 py-3 shadow-xs">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#93C5FD] text-xs font-extrabold text-[#0F3567]">
              {getInitials(staff?.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-bold text-white">
                {staff?.name || 'Petugas Klinik'}
              </p>
              <p className="truncate text-[11px] text-blue-200/80">
                {staff?.role || 'Petugas Loket'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Keluar Sesi"
            aria-label="Keluar Sesi"
            className="shrink-0 rounded-lg p-1.5 text-blue-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="fixed top-0 left-0 z-30 hidden h-screen w-64 lg:block">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-[#091e3a]/60 backdrop-blur-xs" onClick={onClose} />
          <aside className="relative z-10 h-full w-64 max-w-[85vw] shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  )
}

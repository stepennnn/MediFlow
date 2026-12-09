import {
  Activity,
  BriefcaseMedical,
  Calendar,
  CalendarRange,
  FileText,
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
  { to: '/petugas/reservasi', label: 'Manajemen Reservasi', icon: CalendarRange },
  { to: '/dokter-layanan', label: 'Data Dokter & Layanan', icon: BriefcaseMedical },
  { to: '/jadwal', label: 'Jadwal Praktik', icon: Calendar },
  { to: '/pasien', label: 'Data Pasien', icon: Users },
  { to: '/laporan', label: 'Laporan', icon: FileText },
]

export function Sidebar({ staff, open, onClose, onLogout }) {
  const content = (
    <div className="flex h-full flex-col bg-gradient-to-b from-[#103766] via-[#0c2b52] to-[#091e3a] text-slate-100">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400 text-[#091e3a] shadow-md">
            <Activity className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white">MediFlow</span>
            <p className="text-[11px] font-medium uppercase tracking-wider text-blue-200/80">
              Portal Petugas
            </p>
          </div>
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

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-200/60">
          Menu Utama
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
                      ? 'bg-white/15 text-white shadow-xs ring-1 ring-amber-400/40'
                      : 'text-blue-100/80 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        isActive ? 'text-amber-400' : 'text-blue-200/75 group-hover:text-white'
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

      <div className="border-t border-white/10 bg-[#091e3a]/80 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2.5 rounded-xl px-1.5 py-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500/30 text-xs font-bold text-amber-300 ring-1 ring-amber-400/40">
              {getInitials(staff?.name)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {staff?.name || 'Petugas Klinik'}
              </p>
              <p className="truncate text-xs text-blue-200/80">
                {staff?.role || 'Petugas Loket'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onLogout}
            title="Keluar Sesi"
            aria-label="Keluar Sesi"
            className="shrink-0 rounded-lg p-2 text-blue-200 transition-colors hover:bg-white/10 hover:text-amber-300"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block xl:w-68">{content}</aside>
      {open && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div className="fixed inset-0 bg-[#091e3a]/60 backdrop-blur-xs" onClick={onClose} />
          <aside className="relative z-10 w-68 max-w-[85vw] shadow-2xl">{content}</aside>
        </div>
      )}
    </>
  )
}

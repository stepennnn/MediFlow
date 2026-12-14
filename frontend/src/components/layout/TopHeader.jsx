import { Clock3, Menu, UserRound } from 'lucide-react'
import { USE_MOCK } from '../../services/apiClient'

export function TopHeader({ staff, activeClinicsCount = 5, onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="hidden items-center gap-2 rounded-full bg-[#EEF3FF] px-3.5 py-1.5 text-xs font-semibold text-[#0F3567] md:inline-flex">
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span>{activeClinicsCount} Poliklinik Aktif Melayani</span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          {(Boolean(staff?.shift) || USE_MOCK) && (
            <div className="hidden items-center gap-1.5 rounded-full bg-[#F1F5F9] px-3.5 py-1.5 text-xs font-medium text-slate-600 sm:inline-flex">
              <Clock3 className="h-3.5 w-3.5 text-slate-500" />
              <span className="max-w-52 truncate">
                {staff?.shift || 'Shift Pagi: 07:30 - 14:00 WIB'}
              </span>
            </div>
          )}

          <div
            title={staff?.name || 'Profil Petugas'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0F3567] text-white shadow-xs"
          >
            <UserRound className="h-4 w-4" />
          </div>
        </div>
      </div>
    </header>
  )
}

import { Building2, Clock3, Menu, UserRound } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { getInitials } from '../../utils/formatters'

const PAGE_TITLES = {
  '/dashboard': {
    title: 'Dashboard Ringkasan',
    subtitle: 'Ikhtisar operasional, kunjungan, dan antrean klinik hari ini',
  },
  '/petugas/dashboard': {
    title: 'Dashboard Ringkasan',
    subtitle: 'Ikhtisar operasional, kunjungan, dan antrean klinik hari ini',
  },
  '/petugas/antrean': {
    title: 'Antrean Live',
    subtitle: 'Kendalikan pemanggilan pasien dan alur pemeriksaan poliklinik',
  },
  '/petugas/reservasi': {
    title: 'Manajemen Reservasi',
    subtitle: 'Kelola daftar reservasi pasien, verifikasi, dan perubahan status',
  },
  '/dokter-layanan': {
    title: 'Data Dokter & Layanan',
    subtitle: 'Kelola dokter praktik dan layanan poliklinik terdaftar',
  },
  '/petugas/dokter-layanan': {
    title: 'Data Dokter & Layanan',
    subtitle: 'Kelola dokter praktik dan layanan poliklinik terdaftar',
  },
  '/jadwal': {
    title: 'Jadwal Praktik',
    subtitle: 'Pengaturan sesi praktik dokter, ruangan, dan kuota harian',
  },
  '/petugas/jadwal': {
    title: 'Jadwal Praktik',
    subtitle: 'Pengaturan sesi praktik dokter, ruangan, dan kuota harian',
  },
  '/pasien': {
    title: 'Data Pasien',
    subtitle: 'Direktori profil pasien, kontak, dan riwayat kunjungan',
  },
  '/petugas/pasien': {
    title: 'Data Pasien',
    subtitle: 'Direktori profil pasien, kontak, dan riwayat kunjungan',
  },
  '/laporan': {
    title: 'Laporan Operasional Klinik',
    subtitle: 'Statistik kunjungan, tren reservasi, dan performa poliklinik',
  },
  '/petugas/laporan': {
    title: 'Laporan Operasional Klinik',
    subtitle: 'Statistik kunjungan, tren reservasi, dan performa poliklinik',
  },
}

export function TopHeader({ staff, activeClinicsCount = 4, totalClinicsCount = 5, onMenuClick }) {
  const location = useLocation()
  const currentMeta = PAGE_TITLES[location.pathname] || PAGE_TITLES['/dashboard']

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
      <div className="grid grid-cols-2 items-center gap-3 md:grid-cols-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-label="Buka menu navigasi"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold text-[#103766] sm:text-lg">
              {currentMeta.title}
            </h1>
            <p className="hidden truncate text-xs text-slate-500 xl:block">
              {currentMeta.subtitle}
            </p>
          </div>
        </div>

        <div className="hidden justify-center md:flex">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-semibold text-emerald-800">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            <Building2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              {activeClinicsCount}/{totalClinicsCount} Poliklinik Aktif
            </span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5">
          <div className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 sm:inline-flex">
            <Clock3 className="h-3.5 w-3.5 text-amber-600" />
            <span className="truncate max-w-44">{staff?.shift || 'Shift Pagi (07:00 - 14:00)'}</span>
          </div>

          <div
            title={staff?.name || 'Profil Petugas'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#103766] text-xs font-bold text-white shadow-xs"
          >
            {staff?.name ? getInitials(staff.name) : <UserRound className="h-4 w-4" />}
          </div>
        </div>
      </div>
    </header>
  )
}

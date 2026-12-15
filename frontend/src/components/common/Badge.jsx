
const VARIANT_CLASSES = {
  navy: 'bg-[#0F3567] text-white border-[#0F3567]',
  softBlue: 'bg-[#EBF2FF] text-[#174985] border-[#D6E4FF]',
  blue: 'bg-[#EBF2FF] text-[#174985] border-[#D6E4FF]',
  gold: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]',
  emerald: 'bg-[#EBF2FF] text-[#174985] border-[#D6E4FF]',
  red: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
  slate: 'bg-slate-100 text-slate-600 border-slate-200',
}

const STATUS_VARIANT_MAP = {
  Aktif: 'softBlue',
  Tersedia: 'softBlue',
  Selesai: 'softBlue',
  'Selesai Dilayani': 'softBlue',
  Terverifikasi: 'softBlue',
  Terkonfirmasi: 'softBlue',
  Dikonfirmasi: 'softBlue',
  'Sudah Check-In': 'softBlue',
  'Sudah Check-in': 'softBlue',
  'Check-In': 'softBlue',
  'Sedang Diperiksa': 'softBlue',
  'Sedang Dipanggil': 'softBlue',
  'Menunggu Dipanggil': 'gold',
  'Menunggu Check-In': 'gold',
  'Prioritas Terjadwal': 'gold',
  Dipanggil: 'softBlue',
  Dilayani: 'softBlue',
  Menunggu: 'gold',
  'Hampir Penuh': 'gold',
  Cuti: 'gold',
  Tertunda: 'gold',
  Dilewati: 'slate',
  Libur: 'slate',
  Nonaktif: 'red',
  'Non-Aktif': 'red',
  Tutup: 'slate',
  Penuh: 'red',
  Dibatalkan: 'red',
}

export function Badge({ children, variant, status, dot = false, className = '' }) {
  const resolvedVariant = variant || STATUS_VARIANT_MAP[status || children] || 'slate'
  const palette = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.slate

  const dotColor =
    resolvedVariant === 'gold'
      ? 'bg-amber-500'
      : resolvedVariant === 'red'
        ? 'bg-rose-500'
        : resolvedVariant === 'navy'
          ? 'bg-white'
          : resolvedVariant === 'slate'
            ? 'bg-slate-400'
            : 'bg-[#2563EB]'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${palette} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {children}
    </span>
  )
}

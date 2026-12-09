const VARIANT_CLASSES = {
  navy: 'bg-[#103766]/10 text-[#103766] border-[#103766]/20',
  blue: 'bg-blue-50 text-blue-700 border-blue-200',
  gold: 'bg-amber-50 text-amber-800 border-amber-200',
  emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
}

const STATUS_VARIANT_MAP = {
  Aktif: 'emerald',
  Tersedia: 'emerald',
  Selesai: 'emerald',
  'Selesai Dilayani': 'emerald',
  'Sudah Check-In': 'emerald',
  Terverifikasi: 'emerald',
  Terkonfirmasi: 'blue',
  Dikonfirmasi: 'blue',
  'Prioritas Terjadwal': 'gold',
  'Check-In': 'blue',
  'Sedang Diperiksa': 'blue',
  'Sedang Dipanggil': 'gold',
  'Menunggu Dipanggil': 'gold',
  'Menunggu Check-In': 'gold',
  Menunggu: 'gold',
  'Hampir Penuh': 'gold',
  Cuti: 'gold',
  Dilewati: 'slate',
  Nonaktif: 'slate',
  Tutup: 'slate',
  Penuh: 'red',
  Dibatalkan: 'red',
}

export function Badge({ children, variant, status, dot = false, className = '' }) {
  const resolvedVariant = variant || STATUS_VARIANT_MAP[status || children] || 'slate'
  const palette = VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.slate

  const dotColor =
    resolvedVariant === 'emerald'
      ? 'bg-emerald-500'
      : resolvedVariant === 'gold'
        ? 'bg-amber-500'
        : resolvedVariant === 'blue'
          ? 'bg-blue-600'
          : resolvedVariant === 'red'
            ? 'bg-rose-500'
            : resolvedVariant === 'navy'
              ? 'bg-[#103766]'
              : 'bg-slate-400'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${palette} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${dotColor}`} />}
      {children}
    </span>
  )
}

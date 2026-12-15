const VARIANT_STYLES = {
  primary: 'bg-[#0F3567] text-white hover:bg-[#0c2b52] focus:ring-[#0F3567]/30 shadow-xs',
  mediumBlue: 'bg-[#1D5FAD] text-white hover:bg-[#174985] focus:ring-[#1D5FAD]/30 shadow-xs',
  accent: 'bg-[#1D5FAD] text-white hover:bg-[#174985] focus:ring-[#1D5FAD]/30 shadow-xs',
  softBlue: 'bg-[#EBF2FF] text-[#0F3567] hover:bg-[#DCE8FF] focus:ring-[#1D5FAD]/25',
  softYellow: 'bg-[#FDE68A] text-[#78350F] hover:bg-[#FCD34D] focus:ring-amber-400/40',
  softRose: 'bg-[#FEE2E2] text-[#B91C1C] hover:bg-[#FECACA] focus:ring-rose-400/30',
  gold: 'bg-[#FDE68A] text-[#78350F] hover:bg-[#FCD34D] focus:ring-amber-400/40',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 focus:ring-slate-300/40',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30 shadow-xs',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-300/40',
}

const SIZE_STYLES = {
  sm: 'px-3.5 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  icon: Icon,
  iconRight: IconRight,
  onClick,
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus:outline-none focus:ring-2 disabled:opacity-55 disabled:cursor-not-allowed ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.primary
      } ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
      {...rest}
    >
      {loading ? (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : (
        Icon && <Icon className="h-4 w-4 shrink-0" />
      )}
      {children}
      {!loading && IconRight && <IconRight className="h-4 w-4 shrink-0" />}
    </button>
  )
}

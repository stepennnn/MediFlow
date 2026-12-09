const VARIANT_STYLES = {
  primary: 'bg-[#103766] text-white hover:bg-[#0c2b52] focus:ring-[#103766]/30 shadow-sm',
  accent: 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/30 shadow-sm',
  gold: 'bg-amber-500 text-slate-950 hover:bg-amber-400 focus:ring-amber-400/40 shadow-sm',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 focus:ring-slate-300/40',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30 shadow-sm',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 focus:ring-slate-300/40',
}

const SIZE_STYLES = {
  sm: 'px-3 py-1.5 text-xs',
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
    </button>
  )
}

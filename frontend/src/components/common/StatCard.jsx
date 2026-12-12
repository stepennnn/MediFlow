function DonutRing({ percent = 0, dark = false }) {
  const clamped = Math.max(0, Math.min(100, Number(percent) || 0))
  const radius = 18
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg className="h-12 w-12 -rotate-90" viewBox="0 0 44 44">
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={dark ? 'rgba(255,255,255,0.2)' : '#E2E8F0'}
          strokeWidth="4.5"
        />
        <circle
          cx="22"
          cy="22"
          r={radius}
          fill="none"
          stroke={dark ? '#93C5FD' : '#1D5FAD'}
          strokeWidth="4.5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <span
        className={`absolute text-[10px] font-bold ${dark ? 'text-white' : 'text-[#0F3567]'}`}
      >
        {clamped}%
      </span>
    </div>
  )
}

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'navy',
  trend,
  variant = 'light',
  inlineBadge,
  inlineBadgeTone = 'blue',
  donutPercent,
  valueClassName = '',
}) {
  const isDark = variant === 'dark'

  const toneStyles = {
    navy: 'bg-[#EEF3FF] text-[#0F3567]',
    blue: 'bg-[#EEF3FF] text-[#1D5FAD]',
    gold: 'bg-[#FDE68A] text-[#78350F]',
    emerald: 'bg-[#EEF3FF] text-[#174985]',
    rose: 'bg-[#FEE2E2] text-[#DC2626]',
    darkIcon: 'bg-white/15 text-white',
  }

  const badgeToneStyles = {
    blue: 'bg-[#EBF2FF] text-[#1D5FAD]',
    gold: 'bg-[#FDE68A] text-[#78350F]',
    rose: 'text-[#DC2626] bg-transparent px-0',
    darkGold: 'bg-[#091e3a]/70 text-amber-300 border border-amber-400/30',
    muted: 'text-slate-500 bg-transparent px-0',
  }

  return (
    <div
      className={`rounded-2xl p-5 shadow-xs transition-shadow hover:shadow-sm ${
        isDark
          ? 'bg-[#0F3567] text-white'
          : 'border border-slate-200/80 bg-white text-slate-900'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p
            className={`text-xs font-semibold tracking-wide ${
              isDark ? 'text-blue-200/90' : 'text-slate-500'
            }`}
          >
            {title}
          </p>
          <div className="mt-2 flex flex-wrap items-baseline gap-2">
            <p
              className={`text-2xl font-extrabold tracking-tight ${
                isDark ? 'text-white' : 'text-[#0F3567]'
              } ${valueClassName}`}
            >
              {value}
            </p>
            {inlineBadge && (
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  badgeToneStyles[inlineBadgeTone] || badgeToneStyles.blue
                }`}
              >
                {inlineBadge}
              </span>
            )}
          </div>
          {subtitle && (
            <p
              className={`mt-1.5 text-xs leading-relaxed ${
                isDark ? 'text-blue-200/80' : 'text-slate-500'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>

        {typeof donutPercent === 'number' ? (
          <DonutRing percent={donutPercent} dark={isDark} />
        ) : (
          Icon && (
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                isDark ? toneStyles.darkIcon : toneStyles[tone] || toneStyles.navy
              }`}
            >
              <Icon className="h-5 w-5" />
            </div>
          )
        )}
      </div>

      {trend && (
        <div
          className={`mt-3 pt-2 text-xs font-medium ${
            isDark
              ? 'border-t border-white/10 text-blue-100/85'
              : 'text-[#1D5FAD]'
          }`}
        >
          {trend}
        </div>
      )}
    </div>
  )
}

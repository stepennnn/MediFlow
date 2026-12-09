export function StatCard({ title, value, subtitle, icon: Icon, tone = 'navy', trend }) {
  const toneStyles = {
    navy: 'bg-[#103766]/10 text-[#103766]',
    blue: 'bg-blue-50 text-blue-600',
    gold: 'bg-amber-50 text-amber-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    rose: 'bg-rose-50 text-rose-600',
  }

  return (
    <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${toneStyles[tone] || toneStyles.navy}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {trend && (
        <div className="mt-3 border-t border-slate-100 pt-2.5 text-xs font-medium text-slate-600">
          {trend}
        </div>
      )}
    </div>
  )
}

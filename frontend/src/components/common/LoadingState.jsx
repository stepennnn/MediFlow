export function LoadingState({ message = 'Memuat data operasional klinik...', rows = 4 }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
      <div className="flex items-center gap-3 text-sm font-medium text-[#103766]">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-[#103766] border-t-transparent" />
        <span>{message}</span>
      </div>
      <div className="mt-5 space-y-3">
        {Array.from({ length: rows }).map((_, idx) => (
          <div key={idx} className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
        ))}
      </div>
    </div>
  )
}

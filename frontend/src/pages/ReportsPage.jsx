import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  Baby,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  HeartPulse,
  Smile,
  Stethoscope,
  XCircle,
} from 'lucide-react'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { StatCard } from '../components/common/StatCard'
import { USE_MOCK } from '../services/apiClient'
import { reportService } from '../services/reportService'
import { exportReportPdf, exportToCsv } from '../utils/exportHelpers'

function getCurrentMonthLabel() {
  if (USE_MOCK) {
    return 'Bulan Berjalan (Des 2026)'
  }
  const formatted = new Intl.DateTimeFormat('id-ID', {
    month: 'short',
    year: 'numeric',
  }).format(new Date())
  return `Bulan Berjalan (${formatted})`
}

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Hari Terakhir' },
  { value: '30d', label: '30 Hari Terakhir' },
  { value: 'month', label: getCurrentMonthLabel() },
]

const CLINIC_DOT_COLORS = ['bg-[#0F3567]', 'bg-[#1D5FAD]', 'bg-[#60A5FA]', 'bg-amber-500']
const CLINIC_BAR_COLORS = ['bg-[#0F3567]', 'bg-[#1D5FAD]', 'bg-[#60A5FA]', 'bg-amber-400']

function getClinicVisual(name) {
  const lower = String(name || '').toLowerCase()
  if (lower.includes('gigi')) {
    return { Icon: Smile, boxClass: 'bg-[#FDE68A] text-[#78350F]', badgeClass: 'bg-[#FDE68A] text-[#78350F]' }
  }
  if (lower.includes('anak')) {
    return { Icon: Baby, boxClass: 'bg-[#EEF3FF] text-[#1D5FAD]', badgeClass: 'bg-[#EBF2FF] text-[#174985]' }
  }
  if (lower.includes('dalam') || lower.includes('kandungan')) {
    return { Icon: HeartPulse, boxClass: 'bg-[#EEF3FF] text-[#1D5FAD]', badgeClass: 'bg-[#EBF2FF] text-[#174985]' }
  }
  return { Icon: Stethoscope, boxClass: 'bg-[#EEF3FF] text-[#0F3567]', badgeClass: 'bg-[#EBF2FF] text-[#174985]' }
}

export function ReportsPage() {
  const [period, setPeriod] = useState('7d')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [exportNotice, setExportNotice] = useState('')
  const [exportMenuOpen, setExportMenuOpen] = useState(false)

  const loadReport = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await reportService.getReport(period)
      setReport(data)
    } catch (err) {
      setError(err.message || 'Gagal memuat laporan operasional klinik.')
    } finally {
      setLoading(false)
    }
  }, [period])

  useEffect(() => {
    let active = true
    reportService
      .getReport(period)
      .then((data) => {
        if (!active) return
        setReport(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat laporan operasional klinik.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [period])

  const handleExportCsv = () => {
    setExportMenuOpen(false)
    if (!report) return
    const headers = [
      'Poliklinik',
      'Total Antrean',
      'Selesai',
      'Dilewati / Dibatalkan',
      'Rata-rata Waktu Tunggu',
      'Utilisasi Kuota',
    ]
    const rows = report.clinicQueueStats.map((item) => [
      item.clinic,
      item.total,
      item.completed,
      item.skippedOrCanceled,
      item.avgWait,
      item.quotaUsage,
    ])
    exportToCsv(`laporan-operasional-mediflow-${period}.csv`, headers, rows)
    setExportNotice(`File CSV untuk periode "${report.label}" berhasil diunduh.`)
  }

  const handleExportPdf = () => {
    setExportMenuOpen(false)
    setExportNotice('Menyiapkan tampilan cetak / simpan PDF laporan operasional...')
    exportReportPdf()
  }

  const dailyTrend = report?.dailyTrend || []
  const maxTrend = Math.max(...dailyTrend.map((item) => item.reservations), 1)
  const peakDay = dailyTrend.reduce(
    (best, item) => (item.reservations > 0 && item.reservations > (best?.reservations ?? 0) ? item : best),
    null
  )
  const avgDailyReservations =
    dailyTrend.length > 0
      ? Math.round(
          dailyTrend.reduce((sum, item) => sum + item.reservations, 0) / dailyTrend.length
        )
      : 0
  const averageUnitLabel =
    period === '30d' || period === 'month' ? 'Reservasi/minggu' : 'Reservasi/hari'

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D5FAD]">
              Analitik &amp; Kinerja
            </span>
            <span className="text-slate-300">/</span>
            <span className="inline-flex rounded-full bg-[#DBEAFE] px-3 py-0.5 text-[11px] font-bold text-[#0F3567]">
              Data Agregat Periode (Bukan Statistik Hari Ini)
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Laporan Operasional Klinik
          </h1>
        </div>

        <div className="flex flex-col gap-2 sm:items-end">
          <div className="relative">
            <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#0F3567]" />
            <select
              id="report-period"
              aria-label="Pilih periode laporan"
              value={period}
              onChange={(e) => {
                setLoading(true)
                setPeriod(e.target.value)
              }}
              className="rounded-xl border border-slate-200/80 bg-[#F1F5FA] py-2 pr-8 pl-9 text-xs font-bold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none sm:text-sm"
            >
              {PERIOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="relative">
            <Button
              variant="primary"
              size="sm"
              icon={Download}
              disabled={!report || loading}
              onClick={() => setExportMenuOpen((prev) => !prev)}
            >
              Ekspor Laporan (PDF/CSV)
              <ChevronDown className="h-3.5 w-3.5" />
            </Button>

            {exportMenuOpen && (
              <div className="absolute right-0 z-20 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileText className="h-4 w-4 text-[#0F3567]" />
                  Ekspor sebagai PDF
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#1D5FAD]" />
                  Ekspor sebagai CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadReport} />}

      {exportNotice && (
        <div className="no-print flex items-center justify-between rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            {exportNotice}
          </span>
          <button
            type="button"
            onClick={() => setExportNotice('')}
            className="font-bold text-[#1D5FAD] underline hover:text-[#0F3567]"
          >
            Tutup
          </button>
        </div>
      )}

      {loading && !report ? (
        <LoadingState message="Menyusun statistik dan laporan operasional klinik..." rows={5} />
      ) : !report ? (
        <EmptyState
          title="Data laporan belum tersedia"
          description="Pilih periode lain atau muat ulang laporan operasional."
          actionLabel="Muat Ulang"
          onAction={loadReport}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <StatCard
              title="Total Reservasi"
              value={report.summary.totalReservations}
              subtitle={report.label}
              icon={CalendarCheck}
              tone="blue"
            />
            <StatCard
              title="Reservasi Selesai"
              value={report.summary.completedReservations}
              inlineBadge={`${report.summary.attendanceRate}% Rasio`}
              inlineBadgeTone="muted"
              icon={CheckCircle2}
              tone="blue"
            />
            <StatCard
              title="Masih Aktif / Belum Selesai"
              value={report.summary.activeReservations}
              inlineBadge="Aktif"
              inlineBadgeTone="muted"
              icon={Activity}
              tone="blue"
              valueClassName="text-[#1D5FAD]"
            />
            <StatCard
              title="Reservasi Dibatalkan"
              value={report.summary.canceledReservations}
              inlineBadge={`${report.summary.cancellationRate}% Rasio`}
              inlineBadgeTone="muted"
              icon={XCircle}
              tone="rose"
              valueClassName="text-[#DC2626]"
            />
            <StatCard
              variant="dark"
              title="Rata-rata Waktu Tunggu"
              value={
                typeof report.summary.avgWaitMinutes === 'number'
                  ? `${report.summary.avgWaitMinutes} Menit`
                  : report.summary.avgWaitMinutes || '—'
              }
              inlineBadge={typeof report.summary.avgWaitMinutes === 'number' ? 'Optimal' : undefined}
              inlineBadgeTone="darkGold"
              icon={Clock}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#0F3567]">
                      Grafik Reservasi Berdasarkan Tanggal
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Tren harian periode {report.label} (Total {report.summary.totalReservations}{' '}
                      Reservasi)
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#0F3567]">
                    <span className="h-2 w-2 rounded-full bg-[#0F3567]" />
                    Total Reservasi
                  </span>
                </div>

                <div className="mt-8 flex h-56 items-end justify-between gap-2 px-1 sm:gap-3">
                  {dailyTrend.map((point, idx) => {
                    const isZero = point.reservations <= 0
                    const isPeak = !isZero && peakDay && point.label === peakDay.label
                    const isHigh = !isZero && !isPeak && point.reservations >= avgDailyReservations
                    const barHeight = isZero
                      ? 6
                      : Math.max(Math.round((point.reservations / maxTrend) * 165), 28)
                    const barColor = isZero
                      ? 'bg-slate-200'
                      : isPeak
                        ? 'bg-[#0F3567]'
                        : isHigh || idx === dailyTrend.length - 1
                          ? 'bg-[#1D5FAD]'
                          : 'bg-[#E8EEF9]'

                    return (
                      <div
                        key={point.label}
                        className="group flex flex-1 flex-col items-center gap-2"
                        title={`${point.label}: ${point.reservations} reservasi (${point.attended} hadir)`}
                      >
                        <span
                          className={`text-[11px] font-bold transition-opacity ${
                            isPeak
                              ? 'text-[#0F3567]'
                              : 'text-slate-500 opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {point.reservations}
                        </span>
                        <div
                          style={{ height: `${barHeight}px` }}
                          className={`w-full max-w-12 rounded-t-xl transition-all group-hover:opacity-90 ${barColor}`}
                        />
                        <span
                          className={`text-xs ${
                            isPeak ? 'font-extrabold text-[#0F3567]' : 'font-medium text-slate-500'
                          }`}
                        >
                          {point.label}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7FC] px-4 py-2.5 text-xs">
                <p className="text-slate-600">
                  Puncak Reservasi:{' '}
                  <span className="font-bold text-[#0F3567]">
                    {peakDay ? `${peakDay.label} (${peakDay.reservations} Reservasi)` : '-'}
                  </span>
                </p>
                <p className="text-slate-600">
                  Rata-rata:{' '}
                  <span className="font-bold text-[#0F3567]">
                    {avgDailyReservations} {averageUnitLabel}
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="mb-5">
                <h2 className="text-base font-bold text-[#0F3567]">
                  Poliklinik dengan Reservasi Terbanyak
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Distribusi reservasi yang tidak dibatalkan per unit layanan
                </p>
              </div>

              {report.topClinics.length === 0 ? (
                <EmptyState
                  title="Belum ada reservasi poliklinik"
                  description="Distribusi reservasi per unit layanan akan tampil saat terdapat reservasi pada periode ini."
                />
              ) : (
                <div className="space-y-4">
                  {report.topClinics.map((clinic, idx) => (
                    <div key={clinic.name}>
                      <div className="mb-1.5 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-2 font-bold text-[#0F3567]">
                          <span
                            className={`h-2 w-2 rounded-full ${
                              CLINIC_DOT_COLORS[idx % CLINIC_DOT_COLORS.length]
                            }`}
                          />
                          {clinic.name}
                        </span>
                        <span className="text-slate-500">
                          <span className="font-bold text-[#0F3567]">{clinic.visits}</span> reservasi
                        </span>
                      </div>
                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EEF3FF]">
                        <div
                          style={{ width: `${clinic.percentage}%` }}
                          className={`h-full rounded-full ${
                            CLINIC_BAR_COLORS[idx % CLINIC_BAR_COLORS.length]
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F3567]">
                  Ringkasan Statistik Antrean per Poliklinik
                </h2>
                <p className="text-xs text-slate-500">
                  Evaluasi performa pelayanan dan kepatuhan jadwal pasien ({report.label})
                </p>
              </div>
              <span className="inline-flex rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#1D5FAD]">
                {report.clinicQueueStats.length} Poliklinik Aktif
              </span>
            </div>

            {report.clinicQueueStats.length === 0 ? (
              <EmptyState
                title="Belum ada statistik antrean"
                description="Ringkasan statistik antrean per poliklinik belum tersedia pada periode terpilih."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-left text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="rounded-l-xl px-4 py-3">Nama Poli</th>
                      <th className="px-4 py-3">Total Antrean</th>
                      <th className="px-4 py-3">Rata-rata Waktu Tunggu</th>
                      <th className="rounded-r-xl px-4 py-3 text-right">Tingkat Kehadiran</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {report.clinicQueueStats.map((row) => {
                      const { Icon, boxClass, badgeClass } = getClinicVisual(row.clinic)
                      const attendancePct =
                        row.total > 0 ? ((row.completed / row.total) * 100).toFixed(1) : '0.0'
                      return (
                        <tr key={row.clinic} className="hover:bg-slate-50/70">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${boxClass}`}
                              >
                                <Icon className="h-4 w-4" />
                              </div>
                              <span className="font-bold text-[#0F3567]">{row.clinic}</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 font-semibold text-slate-700">
                            {row.total} Antrean
                          </td>
                          <td className="px-4 py-4 font-medium text-slate-600">{row.avgWait}</td>
                          <td className="px-4 py-4 text-right">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${badgeClass}`}
                            >
                              {attendancePct}% Hadir
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

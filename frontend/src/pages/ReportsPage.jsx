import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  FileSpreadsheet,
  FileText,
  XCircle,
} from 'lucide-react'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { StatCard } from '../components/common/StatCard'
import { reportService } from '../services/reportService'
import { exportReportPdf, exportToCsv } from '../utils/exportHelpers'

const PERIOD_OPTIONS = [
  { value: '7d', label: '7 Hari Terakhir' },
  { value: '30d', label: '30 Hari Terakhir' },
  { value: 'month', label: 'Bulan Berjalan (Des 2026)' },
]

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

  const maxTrend = report
    ? Math.max(...report.dailyTrend.map((item) => item.reservations), 1)
    : 1

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Analisis & Performa Klinik
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Evaluasi tingkat kunjungan pasien, tren reservasi harian, dan utilisasi kuota poliklinik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            id="report-period"
            aria-label="Pilih periode laporan"
            value={period}
            onChange={(e) => {
              setLoading(true)
              setPeriod(e.target.value)
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-xs focus:border-[#103766] focus:outline-none"
          >
            {PERIOD_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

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
                  <FileText className="h-4 w-4 text-[#103766]" />
                  Ekspor sebagai PDF
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                  Ekspor sebagai CSV
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadReport} />}

      {exportNotice && (
        <div className="no-print flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-semibold text-blue-800">
          <span className="inline-flex items-center gap-2">
            <Download className="h-4 w-4" />
            {exportNotice}
          </span>
          <button
            type="button"
            onClick={() => setExportNotice('')}
            className="text-blue-700 underline hover:text-blue-900"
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
              subtitle={`Periode: ${report.label}`}
              icon={CalendarCheck}
              tone="navy"
            />
            <StatCard
              title="Reservasi Selesai"
              value={report.summary.completedReservations}
              subtitle={`Rasio hadir ${report.summary.attendanceRate}%`}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              title="Masih Aktif / Belum Selesai"
              value={report.summary.activeReservations}
              subtitle="Menunggu / sedang dilayani"
              icon={Activity}
              tone="blue"
            />
            <StatCard
              title="Reservasi Dibatalkan"
              value={report.summary.canceledReservations}
              subtitle={`Rasio batal ${report.summary.cancellationRate}%`}
              icon={XCircle}
              tone="rose"
            />
            <StatCard
              title="Rata-rata Waktu Tunggu"
              value={`${report.summary.avgWaitMinutes} Mnt`}
              subtitle="Hingga panggilan loket"
              icon={Clock}
              tone="gold"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#103766]">
                    Grafik Reservasi Berdasarkan Tanggal
                  </h2>
                  <p className="text-xs text-slate-500">
                    Perbandingan reservasi masuk dan pasien yang hadir
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#103766]" />
                    Reservasi
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" />
                    Hadir
                  </span>
                </div>
              </div>

              <div className="mt-6 flex h-64 items-end justify-between gap-2 border-b border-slate-100 pb-3 sm:gap-3">
                {report.dailyTrend.map((point) => {
                  const resHeight = Math.max(Math.round((point.reservations / maxTrend) * 185), 16)
                  const attHeight = Math.max(Math.round((point.attended / maxTrend) * 185), 12)
                  return (
                    <div key={point.label} className="flex flex-1 flex-col items-center gap-2">
                      <div className="flex items-end gap-1 sm:gap-1.5">
                        <div className="flex flex-col items-center">
                          <span className="mb-1 text-[11px] font-bold text-[#103766]">
                            {point.reservations}
                          </span>
                          <div
                            style={{ height: `${resHeight}px` }}
                            className="w-4 rounded-t-md bg-[#103766] sm:w-6"
                          />
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="mb-1 text-[11px] font-semibold text-blue-600">
                            {point.attended}
                          </span>
                          <div
                            style={{ height: `${attHeight}px` }}
                            className="w-4 rounded-t-md bg-blue-500 sm:w-6"
                          />
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{point.label}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-[#103766]">
                    Poliklinik & Layanan Paling Banyak Dikunjungi
                  </h2>
                  <p className="text-xs text-slate-500">Distribusi kunjungan per unit layanan</p>
                </div>
                <Award className="h-5 w-5 shrink-0 text-amber-500" />
              </div>

              <div className="space-y-4">
                {report.topClinics.map((clinic, idx) => (
                  <div key={clinic.name}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800">
                        {idx + 1}. {clinic.name}
                      </span>
                      <span className="font-bold text-[#103766]">
                        {clinic.visits} ({clinic.percentage}%)
                      </span>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{ width: `${clinic.percentage}%` }}
                        className={`h-full rounded-full ${
                          idx === 0 ? 'bg-[#103766]' : idx === 1 ? 'bg-blue-600' : 'bg-amber-400'
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4">
              <h2 className="text-base font-bold text-[#103766]">
                Ringkasan Statistik Antrean per Poliklinik
              </h2>
              <p className="text-xs text-slate-500">
                Rekapitulasi antrean selesai, pembatalan, waktu tunggu, dan utilisasi kuota ({report.label})
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-4">Poliklinik</th>
                    <th className="pb-3 pr-4">Total Antrean</th>
                    <th className="pb-3 pr-4">Pelayanan Selesai</th>
                    <th className="pb-3 pr-4">Dilewati / Batal</th>
                    <th className="pb-3 pr-4">Rata-rata Tunggu</th>
                    <th className="pb-3">Utilisasi Kuota</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {report.clinicQueueStats.map((row) => (
                    <tr key={row.clinic} className="hover:bg-slate-50/80">
                      <td className="py-3.5 pr-4 font-semibold text-slate-900">{row.clinic}</td>
                      <td className="py-3.5 pr-4 font-bold text-[#103766]">{row.total}</td>
                      <td className="py-3.5 pr-4 font-medium text-emerald-700">{row.completed}</td>
                      <td className="py-3.5 pr-4 text-amber-700">{row.skippedOrCanceled}</td>
                      <td className="py-3.5 pr-4 font-medium text-slate-700">{row.avgWait}</td>
                      <td className="py-3.5 font-bold text-blue-700">{row.quotaUsage}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

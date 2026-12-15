import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Hourglass,
  Megaphone,
  RotateCw,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { StatCard } from '../components/common/StatCard'
import { useAuth } from '../context/useAuth'
import { USE_MOCK } from '../services/apiClient'
import { dashboardService } from '../services/dashboardService'
import { formatDate, getInitials } from '../utils/formatters'

function getDashboardDateLabel() {
  if (USE_MOCK) {
    return 'Minggu, 06 Desember 2026'
  }
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

const AVATAR_TONES = [
  'bg-[#0F3567] text-white',
  'bg-[#1D5FAD] text-white',
  'bg-[#DBEAFE] text-[#0F3567]',
  'bg-[#93C5FD] text-[#0F3567]',
]

export function DashboardPage() {
  const { staff } = useAuth()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadDashboard = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const response = await dashboardService.getOverview()
      setData(response)
    } catch (err) {
      setError(err.message || 'Gagal memuat ringkasan operasional klinik.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    dashboardService
      .getOverview()
      .then((response) => {
        if (!active) return
        setData(response)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat ringkasan operasional klinik.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  if (loading && !data) {
    return <LoadingState message="Memuat ringkasan operasional MediFlow..." rows={5} />
  }

  if (error && !data) {
    return <ErrorBanner message={error} onRetry={loadDashboard} />
  }

  const weeklyVisits = data?.weeklyVisits || []
  const maxVisits = Math.max(...weeklyVisits.map((item) => item.visits), 1)
  const totalWeeklyVisits = weeklyVisits.reduce((sum, item) => sum + item.visits, 0)
  const peakEntry = weeklyVisits.reduce(
    (best, item) => (item.visits > 0 && item.visits > (best?.visits ?? 0) ? item : best),
    null
  )

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
              Portal Operasional
            </span>
            {(staff?.shift || USE_MOCK) && (
              <span className="text-xs font-medium text-slate-500">
                • {staff?.shift || 'Shift Pagi: 07:30 - 14:00 WIB'}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Dashboard Ringkasan Operasional
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            {getDashboardDateLabel()} — Pemantauan real-time aktivitas poliklinik &amp; antrean pasien
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={RotateCw}
            loading={loading}
            onClick={loadDashboard}
          >
            Perbarui Data
          </Button>
          <Link to="/petugas/antrean">
            <Button variant="primary" size="sm" icon={Megaphone}>
              Buka Antrean Live
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Pasien Terdaftar"
          value={data.metrics.totalPatients}
          icon={Users}
          tone="blue"
          trend={
            <span className="inline-flex items-center gap-1.5 text-[#1D5FAD]">
              <TrendingUp className="h-3.5 w-3.5" />
              {data.metrics.activePatients} pasien berstatus aktif
            </span>
          }
        />
        <StatCard
          title="Dokter Aktif"
          value={data.metrics.activeDoctors}
          icon={Stethoscope}
          tone="blue"
          trend={
            <span className="inline-flex items-center gap-1.5 text-slate-600">
              <span className="h-2 w-2 rounded-full bg-[#0F3567]" />
              {data.metrics.totalDoctors} dokter terdaftar • {data.metrics.activeClinicsCount}{' '}
              Poliklinik
            </span>
          }
        />
        <StatCard
          title="Reservasi Hari Ini"
          value={data.metrics.todayReservations}
          icon={CalendarCheck}
          tone="blue"
          trend={
            <span className="inline-flex items-center gap-1.5 text-[#1D5FAD]">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Terhubung langsung ke antrean poli
            </span>
          }
        />
        <StatCard
          title="Antrean Menunggu"
          value={data.metrics.waitingQueue}
          icon={Hourglass}
          tone="gold"
          trend={
            <span className="inline-flex items-center gap-1.5 text-amber-800">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              {USE_MOCK ? 'Rata-rata waktu tunggu 14 menit' : 'Waktu tunggu rata-rata belum tersedia'}
            </span>
          }
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#0F3567]">
                  Statistik Kunjungan Klinik (7 Hari Terakhir)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Total kunjungan pasien rawat jalan per hari (rolling 7 hari terakhir)
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FF] px-3 py-1 text-xs font-bold text-[#0F3567]">
                <span className="h-2 w-2 rounded-full bg-[#0F3567]" />
                Total: {totalWeeklyVisits} Kunjungan
              </span>
            </div>

            <div className="mt-8 flex h-52 items-end justify-between gap-2.5 px-2 sm:gap-4">
              {weeklyVisits.map((entry, idx) => {
                const isZero = entry.visits <= 0
                const isPeak = !isZero && peakEntry && entry.date === peakEntry.date
                const barHeight = isZero
                  ? 6
                  : Math.max(Math.round((entry.visits / maxVisits) * 148), 24)
                const barColor = isZero
                  ? 'bg-slate-200'
                  : isPeak
                    ? 'bg-[#0F3567]'
                    : idx >= weeklyVisits.length - 2
                      ? 'bg-[#7FB3FF]'
                      : 'bg-[#1D5FAD]'
                return (
                  <div
                    key={entry.date}
                    className="group flex flex-1 flex-col items-center gap-2"
                    title={`${entry.day} (${entry.date}): ${entry.visits} kunjungan, ${entry.completed} selesai`}
                  >
                    <span
                      className={`text-[11px] font-bold transition-opacity ${
                        isPeak
                          ? 'text-[#0F3567]'
                          : 'text-slate-500 opacity-0 group-hover:opacity-100'
                      }`}
                    >
                      {entry.visits}
                    </span>
                    <div
                      style={{ height: `${barHeight}px` }}
                      className={`w-full max-w-11 rounded-t-xl transition-all group-hover:opacity-90 ${barColor}`}
                    />
                    <span
                      className={`text-xs ${
                        isPeak ? 'font-extrabold text-[#0F3567]' : 'font-medium text-slate-500'
                      }`}
                    >
                      {entry.day}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7FC] px-4 py-2.5 text-xs">
            <p className="text-slate-600">
              Puncak kunjungan minggu ini:{' '}
              <span className="font-bold text-[#0F3567]">
                {peakEntry ? `${peakEntry.day} (${peakEntry.visits} pasien)` : '-'}
              </span>
            </p>
            <Link
              to="/laporan"
              className="inline-flex items-center gap-1 font-bold text-[#1D5FAD] hover:text-[#0F3567]"
            >
              Lihat Laporan
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F3567]">Jadwal Praktik Hari Ini</h2>
              <p className="text-xs text-slate-500">Dokter aktif &amp; ketersediaan kuota</p>
            </div>
            <Link to="/jadwal" className="text-xs font-bold text-[#1D5FAD] hover:text-[#0F3567]">
              Semua Jadwal
            </Link>
          </div>

          {data.todaySchedules.length === 0 ? (
            <EmptyState
              title="Belum ada jadwal hari ini"
              description="Tambahkan jadwal praktik dokter di menu Jadwal Praktik."
            />
          ) : (
            <div className="space-y-3">
              {data.todaySchedules.slice(0, 4).map((schedule, idx) => {
                const isFull = schedule.filled >= schedule.quota || schedule.status === 'Penuh'
                const isAlmostFull =
                  !isFull &&
                  (schedule.status === 'Hampir Penuh' ||
                    (schedule.quota > 0 && schedule.filled / schedule.quota >= 0.8))

                const quotaLabel = isFull
                  ? `Penuh (${schedule.filled}/${schedule.quota})`
                  : isAlmostFull
                    ? `Hampir Penuh (${schedule.filled}/${schedule.quota})`
                    : `${schedule.filled} / ${schedule.quota} Kuota`

                const quotaStyle = isFull
                  ? 'bg-[#FEE2E2] text-[#B91C1C]'
                  : isAlmostFull
                    ? 'bg-[#FDE68A] text-[#78350F]'
                    : 'bg-[#DBEAFE] text-[#174985]'

                return (
                  <div
                    key={schedule.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[#F4F7FC] px-3.5 py-3"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                          AVATAR_TONES[idx % AVATAR_TONES.length]
                        }`}
                      >
                        {getInitials(schedule.doctorName)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#0F3567]">
                          {schedule.doctorName}
                        </p>
                        <p className="truncate text-xs text-slate-500">
                          {schedule.clinicName} • {schedule.startTime}–{schedule.endTime}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold whitespace-nowrap ${quotaStyle}`}
                    >
                      {quotaLabel}
                    </span>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#0F3567]">Ringkasan Antrean Hari Ini</h2>
                <p className="text-xs text-slate-500">Status panggilan loket &amp; ruang periksa</p>
              </div>
              <span className="h-2.5 w-2.5 rounded-full bg-[#1D5FAD]" />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl bg-[#0F3567] p-3.5 text-white">
                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                  Sedang Dipanggil
                </p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                  {data.queueSummary.calling ? data.queueSummary.calling.queueNumber : '-'}
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-blue-200">
                  {data.queueSummary.calling
                    ? `${data.queueSummary.calling.clinicName} • ${data.queueSummary.calling.room}`
                    : 'Belum ada panggilan'}
                </p>
              </div>

              <div className="rounded-xl bg-[#EEF3FF] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Berikutnya
                </p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F3567]">
                  {data.queueSummary.next ? data.queueSummary.next.queueNumber : '-'}
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-500">
                  {data.queueSummary.next
                    ? `${data.queueSummary.next.clinicName} • Lobi`
                    : 'Antrean kosong'}
                </p>
              </div>

              <div className="rounded-xl bg-[#EEF3FF] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Selesai
                </p>
                <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#1D5FAD]">
                  {data.queueSummary.completedCount}
                </p>
                <p className="mt-1.5 text-[11px] leading-snug text-slate-500">Pasien terlayani</p>
              </div>
            </div>
          </div>

          <div className="mt-4 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 rounded-xl bg-[#FEF9E7] px-3.5 py-2.5 text-xs">
              <span className="rounded-full bg-[#FDE68A] px-2.5 py-0.5 text-[11px] font-bold text-[#78350F]">
                Menunggu Dipanggil:{' '}
                {data.queueSummary.next ? data.queueSummary.next.queueNumber : '-'}
              </span>
              <span className="truncate font-medium text-slate-700">
                {data.queueSummary.next
                  ? `${data.queueSummary.next.patientName} • ${data.queueSummary.next.clinicName}`
                  : `${data.queueSummary.waitingCount} pasien dalam antrean`}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-[#F4F7FC] px-3.5 py-2.5 text-xs">
              <span className="text-slate-600">
                Antrean aktif berjalan lancar di {data.metrics.activeClinicsCount} poliklinik
              </span>
              <Link
                to="/petugas/antrean"
                className="inline-flex shrink-0 items-center gap-1 font-bold text-[#1D5FAD] hover:text-[#0F3567]"
              >
                Kelola Antrean
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F3567]">Reservasi Terbaru</h2>
              <p className="text-xs text-slate-500">Daftar pendaftaran reservasi terbaru</p>
            </div>
            <Link to="/petugas/reservasi" className="text-xs font-bold text-[#1D5FAD] hover:text-[#0F3567]">
              Lihat Semua
            </Link>
          </div>

          {data.recentReservations.length === 0 ? (
            <EmptyState
              title="Belum ada reservasi terbaru"
              description="Reservasi baru akan tampil di sini."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="rounded-l-xl px-3.5 py-2.5">Kode</th>
                    <th className="px-3.5 py-2.5">Nama Pasien</th>
                    <th className="px-3.5 py-2.5">Poliklinik</th>
                    <th className="rounded-r-xl px-3.5 py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentReservations.slice(0, 4).map((res) => {
                    const visitDate = res.appointmentDate || res.date
                    return (
                      <tr key={res.id} className="hover:bg-slate-50/70">
                        <td className="px-3.5 py-3.5 font-bold text-[#0F3567]">{res.bookingCode}</td>
                        <td className="px-3.5 py-3.5 font-medium text-slate-800">
                          {res.patientName}
                        </td>
                        <td className="px-3.5 py-3.5 text-slate-600">
                          <p>{res.clinicName}</p>
                          {visitDate && (
                            <p className="text-[11px] text-slate-400">
                              Kunjungan: {formatDate(visitDate)}
                            </p>
                          )}
                        </td>
                        <td className="px-3.5 py-3.5 text-right">
                          <Badge status={res.status}>{res.status}</Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

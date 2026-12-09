import { useCallback, useEffect, useState } from 'react'
import {
  Activity,
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  Megaphone,
  RotateCw,
  Stethoscope,
  Users,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { StatCard } from '../components/common/StatCard'
import { dashboardService } from '../services/dashboardService'
import { formatDate } from '../utils/formatters'

export function DashboardPage() {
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

  const maxVisits = Math.max(...(data?.weeklyVisits || []).map((item) => item.visits), 1)

  return (
    <div className="space-y-6">
      {error && <ErrorBanner message={error} onRetry={loadDashboard} />}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Ringkasan Operasional • Minggu, 06 Desember 2026
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Pantau statistik kunjungan, jadwal praktik dokter, dan status antrean poliklinik hari ini.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" size="sm" icon={RotateCw} loading={loading} onClick={loadDashboard}>
            Perbarui Data
          </Button>
          <Link to="/petugas/antrean">
            <Button variant="primary" size="sm" icon={ArrowRight}>
              Buka Antrean Live
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Pasien Terdaftar"
          value={data.metrics.totalPatients}
          subtitle={`${data.metrics.activePatients} pasien berstatus aktif`}
          icon={Users}
          tone="navy"
          trend="Rekam medis terintegrasi klinik"
        />
        <StatCard
          title="Dokter Aktif"
          value={data.metrics.activeDoctors}
          subtitle={`Dari ${data.metrics.totalDoctors} dokter di ${data.metrics.activeClinicsCount} poli aktif`}
          icon={Stethoscope}
          tone="emerald"
          trend="Siap melayani sesi hari ini"
        />
        <StatCard
          title="Reservasi Hari Ini"
          value={data.metrics.todayReservations}
          subtitle="Terjadwal untuk layanan hari ini"
          icon={CalendarCheck}
          tone="blue"
          trend="Terhubung langsung ke antrean poli"
        />
        <StatCard
          title="Antrean Menunggu"
          value={data.metrics.waitingQueue}
          subtitle="Pasien menunggu giliran panggilan"
          icon={Activity}
          tone="gold"
          trend="Waktu tunggu rata-rata 14 menit"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#103766]">Grafik Kunjungan 7 Hari</h2>
              <p className="text-xs text-slate-500">Perbandingan total kunjungan dan pelayanan selesai</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#103766]" />
                Total Kunjungan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" />
                Selesai
              </span>
            </div>
          </div>

          <div className="mt-6 flex h-60 items-end justify-between gap-2 border-b border-slate-100 pb-3 sm:gap-3">
            {data.weeklyVisits.map((entry) => {
              const visitHeight = Math.max(Math.round((entry.visits / maxVisits) * 175), 14)
              const completedHeight = Math.max(Math.round((entry.completed / maxVisits) * 175), 10)
              return (
                <div key={entry.date} className="group flex flex-1 flex-col items-center gap-2">
                  <div className="flex items-end gap-1 sm:gap-1.5">
                    <div className="flex flex-col items-center">
                      <span className="mb-1 text-[11px] font-bold text-[#103766]">{entry.visits}</span>
                      <div
                        style={{ height: `${visitHeight}px` }}
                        className="w-3.5 rounded-t-md bg-[#103766] transition-all group-hover:bg-blue-600 sm:w-5"
                      />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="mb-1 text-[11px] font-semibold text-amber-600">{entry.completed}</span>
                      <div
                        style={{ height: `${completedHeight}px` }}
                        className="w-3.5 rounded-t-md bg-amber-400 transition-all group-hover:bg-amber-300 sm:w-5"
                      />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs font-semibold text-slate-700">{entry.day}</p>
                    <p className="text-[10px] text-slate-400">{entry.date}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#103766]">Jadwal Praktik Hari Ini</h2>
              <p className="text-xs text-slate-500">Ketersediaan kuota sesi dokter aktif</p>
            </div>
            <Link to="/jadwal" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Kelola Jadwal
            </Link>
          </div>

          {data.todaySchedules.length === 0 ? (
            <EmptyState title="Belum ada jadwal hari ini" description="Tambahkan jadwal praktik dokter di menu Jadwal Praktik." />
          ) : (
            <div className="space-y-3">
              {data.todaySchedules.slice(0, 4).map((schedule) => {
                const pct = schedule.quota > 0 ? Math.round((schedule.filled / schedule.quota) * 100) : 0
                return (
                  <div key={schedule.id} className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{schedule.doctorName}</p>
                        <p className="text-xs text-slate-500">
                          {schedule.clinicName} • {schedule.startTime} - {schedule.endTime}
                        </p>
                      </div>
                      <Badge status={schedule.status}>{schedule.status}</Badge>
                    </div>
                    <div className="mt-2.5">
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-600">Kuota Terisi</span>
                        <span className="font-bold text-[#103766]">
                          {schedule.filled} / {schedule.quota} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                        <div
                          style={{ width: `${Math.min(pct, 100)}%` }}
                          className={`h-full rounded-full ${
                            pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-[#103766]'
                          }`}
                        />
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-[#103766]">Ringkasan Antrean Hari Ini</h2>
                <p className="text-xs text-slate-500">Status pemanggilan pasien real-time</p>
              </div>
              <Link
                to="/petugas/antrean"
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
              >
                Detail
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                  <Megaphone className="h-3.5 w-3.5" />
                  Sedang Dipanggil
                </p>
                <p className="mt-2 text-xl font-extrabold text-[#103766]">
                  {data.queueSummary.calling ? data.queueSummary.calling.queueNumber : '-'}
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                  {data.queueSummary.calling ? data.queueSummary.calling.patientName : 'Tidak ada'}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-blue-800">
                  Berikutnya
                </p>
                <p className="mt-2 text-xl font-extrabold text-[#103766]">
                  {data.queueSummary.next ? data.queueSummary.next.queueNumber : '-'}
                </p>
                <p className="mt-0.5 truncate text-xs font-medium text-slate-700">
                  {data.queueSummary.next ? data.queueSummary.next.patientName : 'Kosong'}
                </p>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                <p className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Selesai
                </p>
                <p className="mt-2 text-xl font-extrabold text-emerald-800">
                  {data.queueSummary.completedCount}
                </p>
                <p className="mt-0.5 text-xs font-medium text-emerald-700">Pasien dilayani</p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300/80 bg-amber-50 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              <span className="text-xs font-semibold text-amber-900">
                {data.queueSummary.calling
                  ? `${data.queueSummary.calling.clinicName} • ${data.queueSummary.calling.room}`
                  : `${data.queueSummary.waitingCount} pasien dalam antrean tunggu`}
              </span>
            </div>
            <Badge status={data.queueSummary.calling ? 'Sedang Dipanggil' : 'Menunggu'} dot>
              {data.queueSummary.calling ? 'Panggilan Aktif' : 'Siaga Loket'}
            </Badge>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#103766]">Reservasi Terbaru</h2>
              <p className="text-xs text-slate-500">Daftar reservasi pasien yang baru masuk ke sistem</p>
            </div>
            <Link to="/petugas/reservasi" className="text-xs font-semibold text-blue-600 hover:text-blue-700">
              Lihat Semua
            </Link>
          </div>

          {data.recentReservations.length === 0 ? (
            <EmptyState title="Belum ada reservasi terbaru" description="Reservasi baru akan tampil di sini." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-3">Kode</th>
                    <th className="pb-3 pr-3">Pasien</th>
                    <th className="pb-3 pr-3">Poliklinik</th>
                    <th className="pb-3 pr-3">Jadwal</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.recentReservations.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/80">
                      <td className="py-3 pr-3 font-semibold text-[#103766]">{res.bookingCode}</td>
                      <td className="py-3 pr-3">
                        <p className="font-medium text-slate-900">{res.patientName}</p>
                        <p className="text-xs text-slate-500">{res.mrn}</p>
                      </td>
                      <td className="py-3 pr-3 text-slate-700">{res.clinicName}</td>
                      <td className="py-3 pr-3 text-xs text-slate-600">
                        <p className="font-medium text-slate-800">{formatDate(res.date)}</p>
                        <p>{res.timeSlot}</p>
                      </td>
                      <td className="py-3">
                        <Badge status={res.status} dot>
                          {res.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

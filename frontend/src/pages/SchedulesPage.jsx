import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CalendarClock,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Users,
} from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { StatCard } from '../components/common/StatCard'
import { ScheduleFormModal } from '../components/modals/ScheduleFormModal'
import { clinicService } from '../services/clinicService'
import { doctorService } from '../services/doctorService'
import { scheduleService } from '../services/scheduleService'
import { formatDate } from '../utils/formatters'

const PAGE_SIZE = 5

export function SchedulesPage() {
  const [schedules, setSchedules] = useState([])
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [serviceFilter, setServiceFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [scheduleData, doctorData, serviceData] = await Promise.all([
        scheduleService.getAll(),
        doctorService.getAll(),
        clinicService.getAll(),
      ])
      setSchedules(scheduleData)
      setDoctors(doctorData)
      setServices(serviceData)
    } catch (err) {
      setError(err.message || 'Gagal memuat data jadwal praktik dokter.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([scheduleService.getAll(), doctorService.getAll(), clinicService.getAll()])
      .then(([scheduleData, doctorData, serviceData]) => {
        if (!active) return
        setSchedules(scheduleData)
        setDoctors(doctorData)
        setServices(serviceData)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat data jadwal praktik dokter.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredSchedules = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return schedules.filter((item) => {
      const matchesService = serviceFilter === 'ALL' || item.serviceId === serviceFilter
      const matchesDate = !dateFilter || item.date === dateFilter
      const matchesQuery =
        !query ||
        item.doctorName.toLowerCase().includes(query) ||
        item.clinicName.toLowerCase().includes(query) ||
        item.room.toLowerCase().includes(query)
      return matchesService && matchesDate && matchesQuery
    })
  }, [schedules, searchQuery, serviceFilter, dateFilter])

  const paginatedSchedules = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredSchedules.slice(start, start + PAGE_SIZE)
  }, [filteredSchedules, currentPage])

  const summary = useMemo(() => {
    const totalSessions = schedules.length
    const openSessions = schedules.filter(
      (item) => item.status === 'Tersedia' || item.status === 'Hampir Penuh'
    ).length
    const totalQuota = schedules.reduce((sum, item) => sum + item.quota, 0)
    const totalFilled = schedules.reduce((sum, item) => sum + item.filled, 0)
    return {
      totalSessions,
      openSessions,
      totalQuota,
      totalFilled,
      remainingQuota: Math.max(totalQuota - totalFilled, 0),
    }
  }, [schedules])

  const handleSaveSchedule = async (payload) => {
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      if (editingSchedule) {
        await scheduleService.update(editingSchedule.id, payload)
        setFeedback('Jadwal praktik dokter berhasil diperbarui.')
      } else {
        await scheduleService.create(payload)
        setFeedback('Jadwal praktik dokter baru berhasil ditambahkan.')
      }
      setFormOpen(false)
      setEditingSchedule(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan jadwal praktik.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteSchedule = async () => {
    if (!deleteTarget) return
    setSaving(true)
    setError('')
    try {
      await scheduleService.remove(deleteTarget.id)
      setFeedback(
        `Jadwal praktik ${deleteTarget.doctorName} (${formatDate(deleteTarget.date)}) telah dihapus.`
      )
      setDeleteTarget(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Gagal menghapus jadwal praktik.')
    } finally {
      setSaving(false)
    }
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setServiceFilter('ALL')
    setDateFilter('')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Jadwal Praktik Dokter
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Atur sesi layanan dokter DPJP, ruangan, dan pemantauan kuota harian.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={Plus}
          onClick={() => {
            setEditingSchedule(null)
            setFormOpen(true)
          }}
        >
          Tambah Jadwal Baru
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Sesi Jadwal"
          value={summary.totalSessions}
          subtitle="Seluruh sesi terjadwal"
          icon={CalendarClock}
          tone="navy"
        />
        <StatCard
          title="Sesi Aktif / Dibuka"
          value={summary.openSessions}
          subtitle="Masih menerima pendaftaran"
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          title="Total Kuota Pasien"
          value={summary.totalQuota}
          subtitle="Kapasitas total seluruh sesi"
          icon={Users}
          tone="blue"
        />
        <StatCard
          title="Kuota Terisi / Sisa"
          value={`${summary.totalFilled} / ${summary.remainingQuota}`}
          subtitle="Perbandingan terisi & sisa kuota"
          icon={Users}
          tone="gold"
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nama dokter DPJP, poliklinik, atau ruangan..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value)
                setCurrentPage(1)
              }}
              aria-label="Filter poliklinik"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
            >
              <option value="ALL">Semua Poliklinik</option>
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value)
                setCurrentPage(1)
              }}
              aria-label="Filter tanggal praktik"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex md:col-span-1">
            <Button
              variant="secondary"
              size="md"
              icon={RotateCcw}
              onClick={handleResetFilters}
              className="w-full"
            >
              Reset
            </Button>
          </div>
        </div>

        {loading && schedules.length === 0 ? (
          <LoadingState message="Memuat jadwal praktik dokter..." rows={5} />
        ) : filteredSchedules.length === 0 ? (
          <EmptyState
            title="Jadwal praktik tidak ditemukan"
            description="Tidak ada sesi praktik dokter yang sesuai dengan filter pencarian, poliklinik, atau tanggal."
            actionLabel="Reset Filter"
            onAction={handleResetFilters}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[840px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-4">Dokter DPJP</th>
                    <th className="pb-3 pr-4">Layanan / Poliklinik</th>
                    <th className="pb-3 pr-4">Tanggal Praktik</th>
                    <th className="pb-3 pr-4">Jam Sesi</th>
                    <th className="pb-3 pr-4">Kuota Terisi / Maksimal</th>
                    <th className="pb-3 pr-4">Status Jadwal</th>
                    <th className="pb-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSchedules.map((item) => {
                    const pct = item.quota > 0 ? Math.round((item.filled / item.quota) * 100) : 0
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 pr-4 font-semibold text-slate-900">
                          {item.doctorName}
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-slate-800">{item.clinicName}</p>
                          <p className="text-xs text-slate-500">{item.room}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-700">
                          <p className="font-semibold text-slate-900">{formatDate(item.date)}</p>
                          <p className="text-slate-500">{item.dayName}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-700">
                          <p className="font-semibold text-[#103766]">
                            {item.sessionName || 'Sesi Pagi'}
                          </p>
                          <p>
                            {item.startTime} - {item.endTime} WIB
                          </p>
                        </td>
                        <td className="w-52 py-3.5 pr-4">
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#103766]">
                              {item.filled} / {item.quota}
                            </span>
                            <span className="text-slate-500">{pct}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
                            <div
                              style={{ width: `${Math.min(pct, 100)}%` }}
                              className={`h-full rounded-full ${
                                pct >= 100
                                  ? 'bg-rose-500'
                                  : pct >= 80
                                    ? 'bg-amber-500'
                                    : 'bg-[#103766]'
                              }`}
                            />
                          </div>
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge status={item.status} dot>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSchedule(item)
                                setFormOpen(true)
                              }}
                              title="Edit Jadwal"
                              aria-label={`Edit jadwal ${item.doctorName}`}
                              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-600"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Hapus Jadwal"
                              aria-label={`Hapus jadwal ${item.doctorName}`}
                              className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredSchedules.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="jadwal"
            />
          </>
        )}
      </div>

      <ScheduleFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false)
          setEditingSchedule(null)
        }}
        schedule={editingSchedule}
        doctors={doctors}
        services={services}
        onSubmit={handleSaveSchedule}
        saving={saving}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteSchedule}
        loading={saving}
        title="Hapus Jadwal Praktik"
        message={`Apakah Anda yakin ingin menghapus jadwal ${deleteTarget?.doctorName} pada ${formatDate(deleteTarget?.date)}?`}
      />
    </div>
  )
}

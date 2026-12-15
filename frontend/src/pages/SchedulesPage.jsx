import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Calendar,
  CalendarOff,
  Edit3,
  Eye,
  Hourglass,
  Plus,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Modal } from '../components/common/Modal'
import { Pagination } from '../components/common/Pagination'
import { StatCard } from '../components/common/StatCard'
import { ScheduleFormModal } from '../components/modals/ScheduleFormModal'
import { clinicService } from '../services/clinicService'
import { doctorService } from '../services/doctorService'
import { scheduleService } from '../services/scheduleService'
import { formatDate, getInitials } from '../utils/formatters'

const PAGE_SIZE = 5

const AVATAR_TONES = [
  'bg-[#DBEAFE] text-[#0F3567]',
  'bg-[#E0E7FF] text-[#1E3A8A]',
  'bg-[#FEF3C7] text-[#92400E]',
  'bg-[#EBF2FF] text-[#174985]',
]

export function SchedulesPage() {
  const [schedules, setSchedules] = useState([])
  const [queriedSchedules, setQueriedSchedules] = useState(null)
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [serviceFilter, setServiceFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [formOpen, setFormOpen] = useState(false)
  const [editingSchedule, setEditingSchedule] = useState(null)
  const [viewingSchedule, setViewingSchedule] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const hasFilters = Boolean(debouncedSearch.trim()) || serviceFilter !== 'ALL' || Boolean(dateFilter)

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

      if (hasFilters) {
        const filtered = await scheduleService.getAll({
          search: debouncedSearch,
          clinicId: serviceFilter,
          date: dateFilter,
        })
        setQueriedSchedules(filtered)
      } else {
        setQueriedSchedules(null)
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data jadwal praktik dokter.')
    } finally {
      setLoading(false)
    }
  }, [debouncedSearch, serviceFilter, dateFilter, hasFilters])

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

  useEffect(() => {
    let active = true

    if (!hasFilters) {
      return () => {
        active = false
      }
    }

    scheduleService
      .getAll({
        search: debouncedSearch,
        clinicId: serviceFilter,
        date: dateFilter,
      })
      .then((data) => {
        if (!active) return
        setQueriedSchedules(data)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memfilter data jadwal praktik dokter.')
      })

    return () => {
      active = false
    }
  }, [debouncedSearch, serviceFilter, dateFilter, hasFilters])

  const filteredSchedules = hasFilters && queriedSchedules !== null ? queriedSchedules : schedules

  const paginatedSchedules = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredSchedules.slice(start, start + PAGE_SIZE)
  }, [filteredSchedules, currentPage])

  const summary = useMemo(() => {
    const totalSessions = schedules.length
    const activeServicesCount = services.filter((item) => item.status === 'Aktif').length
    const totalQuota = schedules.reduce((sum, item) => sum + item.quota, 0)
    const totalFilled = schedules.reduce((sum, item) => sum + item.filled, 0)
    const capacityPct = totalQuota > 0 ? Math.round((totalFilled / totalQuota) * 100) : 0
    const almostFullCount = schedules.filter(
      (item) =>
        item.status === 'Hampir Penuh' ||
        (item.quota > item.filled && item.quota - item.filled <= 5)
    ).length
    const offDoctorsCount = doctors.filter((item) => item.status !== 'Aktif').length
    return {
      totalSessions,
      activeServicesCount,
      totalQuota,
      totalFilled,
      capacityPct,
      almostFullCount,
      offDoctorsCount,
    }
  }, [schedules, services, doctors])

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
      setDeleteTarget(null)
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D5FAD]">
            01 / Operasional Klinik <span className="text-slate-400">• Shift Aktif: Pagi &amp; Siang</span>
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Manajemen Jadwal Praktik Dokter
          </h1>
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
          title="TOTAL JADWAL HARI INI"
          value={`${summary.totalSessions} Sesi`}
          subtitle={`${summary.activeServicesCount} Poliklinik Aktif`}
          icon={Calendar}
          tone="blue"
        />
        <StatCard
          title="KUOTA TERISI"
          value={`${summary.totalFilled} / ${summary.totalQuota}`}
          subtitle={`${summary.capacityPct}% Kapasitas Terpakai`}
          donutPercent={summary.capacityPct}
        />
        <StatCard
          title="JADWAL HAMPIR PENUH"
          value={`${summary.almostFullCount} Sesi`}
          subtitle="Sisa < 5 Kuota Pasien"
          icon={Hourglass}
          tone="gold"
          valueClassName="text-amber-700"
        />
        <StatCard
          title="DOKTER LIBUR / CUTI"
          value={`${summary.offDoctorsCount} Dokter`}
          subtitle="Jadwal Dialihkan"
          icon={CalendarOff}
          tone="rose"
          valueClassName="text-[#DC2626]"
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {feedback && (
        <div className="rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          {feedback}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nama dokter DPJP..."
              className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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
              className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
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
              className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex md:col-span-1">
            <Button
              variant="softBlue"
              size="md"
              icon={RotateCcw}
              onClick={handleResetFilters}
              className="w-full"
            >
              Reset
            </Button>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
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
                  <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="rounded-l-xl px-4 py-3">Dokter DPJP</th>
                    <th className="px-4 py-3">Layanan / Poliklinik</th>
                    <th className="px-4 py-3">Tanggal Praktik</th>
                    <th className="px-4 py-3">Jam Sesi</th>
                    <th className="px-4 py-3">Kuota Terisi / Maksimal</th>
                    <th className="px-4 py-3">Status Jadwal</th>
                    <th className="rounded-r-xl px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedSchedules.map((item, idx) => {
                    const pct = item.quota > 0 ? Math.round((item.filled / item.quota) * 100) : 0
                    const remaining = Math.max(item.quota - item.filled, 0)
                    return (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                                AVATAR_TONES[idx % AVATAR_TONES.length]
                              }`}
                            >
                              {getInitials(item.doctorName)}
                            </div>
                            <div>
                              <p className="font-bold text-[#0F3567]">{item.doctorName}</p>
                              <p className="text-xs text-slate-500">
                                ID: {item.doctorId} • {item.room}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-lg bg-[#EEF3FF] px-2.5 py-1 text-xs font-semibold text-[#174985]">
                            {item.clinicName}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-700">
                          <p className="font-bold text-[#0F3567]">{formatDate(item.date)}</p>
                          <p className="text-slate-500">{item.dayName}</p>
                        </td>
                        <td className="px-4 py-4 text-xs text-slate-700">
                          <p className="font-bold text-[#0F3567]">
                            {item.sessionName || 'Sesi Pagi'}
                          </p>
                          <p className="text-slate-500">
                            {item.startTime} - {item.endTime} WIB
                          </p>
                        </td>
                        <td className="w-52 px-4 py-4">
                          <div className="mb-1 flex items-center justify-between text-xs">
                            <span className="font-bold text-[#0F3567]">
                              {item.filled} / {item.quota}
                            </span>
                            <span
                              className={`font-semibold ${
                                pct >= 100 ? 'text-rose-600' : 'text-slate-500'
                              }`}
                            >
                              {pct >= 100 ? '100%' : `Sisa ${remaining}`}
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-slate-200/80">
                            <div
                              style={{ width: `${Math.min(pct, 100)}%` }}
                              className={`h-full rounded-full ${
                                pct >= 100
                                  ? 'bg-rose-600'
                                  : pct >= 80
                                    ? 'bg-amber-500'
                                    : 'bg-[#1D5FAD]'
                              }`}
                            />
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <Badge status={item.status} dot>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingSchedule(item)}
                              title="Lihat Detail Jadwal"
                              aria-label={`Lihat detail jadwal ${item.doctorName}`}
                              className="rounded-lg p-2 text-[#1D5FAD] transition-colors hover:bg-[#EEF3FF]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingSchedule(item)
                                setFormOpen(true)
                              }}
                              title="Edit Jadwal"
                              aria-label={`Edit jadwal ${item.doctorName}`}
                              className="rounded-lg p-2 text-[#0F3567] transition-colors hover:bg-[#EEF3FF]"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              title="Hapus Jadwal"
                              aria-label={`Hapus jadwal ${item.doctorName}`}
                              className="rounded-lg p-2 text-rose-600 transition-colors hover:bg-rose-50"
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
              itemLabel="jadwal praktik"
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

      <Modal
        open={Boolean(viewingSchedule)}
        onClose={() => setViewingSchedule(null)}
        title="Detail Jadwal Praktik"
        subtitle="Ringkasan sesi praktik dokter DPJP dan kapasitas kuota"
        size="md"
        footer={
          <>
            <Button variant="softBlue" onClick={() => setViewingSchedule(null)}>
              Tutup
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                const target = viewingSchedule
                setViewingSchedule(null)
                setEditingSchedule(target)
                setFormOpen(true)
              }}
            >
              Edit Jadwal
            </Button>
          </>
        }
      >
        {viewingSchedule && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F2F6FF] p-4">
              <div>
                <p className="text-base font-bold text-[#0F3567]">{viewingSchedule.doctorName}</p>
                <p className="text-xs text-slate-600">
                  {viewingSchedule.clinicName} • {viewingSchedule.room}
                </p>
              </div>
              <Badge status={viewingSchedule.status} dot>
                {viewingSchedule.status}
              </Badge>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl bg-[#F8FAFD] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tanggal Praktik
                </p>
                <p className="mt-1 font-bold text-[#0F3567]">
                  {formatDate(viewingSchedule.date)} ({viewingSchedule.dayName})
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAFD] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Sesi &amp; Jam
                </p>
                <p className="mt-1 font-bold text-[#0F3567]">
                  {viewingSchedule.sessionName} • {viewingSchedule.startTime}–
                  {viewingSchedule.endTime} WIB
                </p>
              </div>
              <div className="col-span-2 rounded-xl bg-[#F8FAFD] p-3.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Kapasitas Kuota Pasien
                </p>
                <p className="mt-1 font-bold text-[#0F3567]">
                  {viewingSchedule.filled} terisi dari {viewingSchedule.quota} kuota maksimal (Sisa{' '}
                  {Math.max(viewingSchedule.quota - viewingSchedule.filled, 0)} slot)
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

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

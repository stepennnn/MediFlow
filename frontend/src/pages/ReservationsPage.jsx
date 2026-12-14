import { useCallback, useEffect, useMemo, useState } from 'react'
import { Calendar, CheckCircle2, Clock, Download, Eye, Search, UserCheck, XCircle } from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { StatCard } from '../components/common/StatCard'
import { ReservationDetailModal } from '../components/modals/ReservationDetailModal'
import { USE_MOCK } from '../services/apiClient'
import { reservationService } from '../services/reservationService'
import { exportToCsv } from '../utils/exportHelpers'
import { formatDate } from '../utils/formatters'

const PAGE_SIZE = 5

export function ReservationsPage() {
  const [reservations, setReservations] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [dateFilter, setDateFilter] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selectedReservation, setSelectedReservation] = useState(null)

  const loadReservations = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const items = await reservationService.getAll()
      setReservations(items)
    } catch (err) {
      setError(err.message || 'Gagal memuat daftar reservasi pasien.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    reservationService
      .getAll()
      .then((items) => {
        if (!active) return
        setReservations(items)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat daftar reservasi pasien.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const summary = useMemo(() => {
    const total = reservations.length
    const canceled = reservations.filter((item) => item.status === 'Dibatalkan').length
    const cancelRate = total > 0 ? ((canceled / total) * 100).toFixed(1) : '0.0'
    return {
      total,
      waitingCheckIn: reservations.filter(
        (item) => item.status === 'Menunggu' || item.status === 'Terkonfirmasi'
      ).length,
      checkedIn: reservations.filter((item) => item.status === 'Check-In').length,
      completed: reservations.filter((item) => item.status === 'Selesai').length,
      canceled,
      cancelRate,
    }
  }, [reservations])

  const filteredReservations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return reservations.filter((item) => {
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter
      const matchesDate = !dateFilter || item.date === dateFilter
      const matchesQuery =
        !query ||
        item.bookingCode.toLowerCase().includes(query) ||
        item.patientName.toLowerCase().includes(query) ||
        item.mrn.toLowerCase().includes(query) ||
        item.clinicName.toLowerCase().includes(query)

      return matchesStatus && matchesDate && matchesQuery
    })
  }, [reservations, searchQuery, statusFilter, dateFilter])

  const paginatedReservations = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredReservations.slice(start, start + PAGE_SIZE)
  }, [filteredReservations, currentPage])

  const handleSaveStatus = async (id, payload) => {
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      const updated = await reservationService.updateStatus(id, payload)
      setReservations((prev) => prev.map((item) => (item.id === id ? updated : item)))
      setSelectedReservation(null)
      setFeedback(`Reservasi ${updated.bookingCode} berhasil diperbarui ke status "${updated.status}".`)
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status reservasi.')
    } finally {
      setSaving(false)
    }
  }

  const handleExportData = () => {
    const headers = [
      'Kode Reservasi',
      'Nama Pasien',
      'No. RM',
      'Dokter',
      'Poliklinik',
      'Tanggal',
      'Sesi & Jam',
      'No. Antrean',
      'Status',
    ]
    const rows = filteredReservations.map((item) => [
      item.bookingCode,
      item.patientName,
      item.mrn,
      item.doctorName,
      item.clinicName,
      item.date,
      `${item.sessionName || 'Sesi Pagi'} (${item.timeSlot})`,
      item.queueNumber || '-',
      item.status,
    ])
    exportToCsv('data-reservasi-mediflow.csv', headers, rows)
    setFeedback(`Berhasil mengekspor ${filteredReservations.length} data reservasi ke CSV.`)
  }

  const resetFilters = () => {
    setSearchQuery('')
    setStatusFilter('ALL')
    setDateFilter('')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D5FAD]">
            {USE_MOCK ? 'Operasional Pendaftaran • Shift Pagi' : 'Operasional Pendaftaran'}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Manajemen Data Reservasi Pasien
          </h1>
        </div>
        <Button
          variant="secondary"
          size="sm"
          icon={Download}
          disabled={filteredReservations.length === 0}
          onClick={handleExportData}
        >
          Ekspor Data
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title="Total Hari Ini"
          value={summary.total}
          inlineBadge="Terdata"
          inlineBadgeTone="blue"
          icon={Calendar}
          tone="blue"
        />
        <StatCard
          title="Menunggu Check-in"
          value={summary.waitingCheckIn}
          inlineBadge="Prioritas"
          inlineBadgeTone="gold"
          icon={Clock}
          tone="gold"
        />
        <StatCard
          title="Sudah Check-in"
          value={summary.checkedIn}
          inlineBadge="Di Antrean"
          inlineBadgeTone="blue"
          icon={UserCheck}
          tone="blue"
        />
        <StatCard
          title="Selesai"
          value={summary.completed}
          inlineBadge="Tuntas"
          inlineBadgeTone="blue"
          icon={CheckCircle2}
          tone="blue"
        />
        <StatCard
          title="Dibatalkan"
          value={summary.canceled}
          inlineBadge={`${summary.cancelRate}%`}
          inlineBadgeTone="rose"
          icon={XCircle}
          tone="rose"
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={loadReservations} />}

      {feedback && (
        <div className="rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          {feedback}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-6">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
                placeholder="Cari kode booking (#MF-...) atau nama pasien..."
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
                aria-label="Filter status reservasi"
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              >
                <option value="ALL">Semua Status</option>
                <option value="Menunggu">Menunggu</option>
                <option value="Terkonfirmasi">Terkonfirmasi</option>
                <option value="Check-In">Check-In</option>
                <option value="Selesai">Selesai</option>
                <option value="Dibatalkan">Dibatalkan</option>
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
                aria-label="Filter tanggal reservasi"
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <p className="shrink-0 text-xs font-medium text-slate-500">
            Menampilkan {filteredReservations.length} dari {reservations.length} reservasi
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
        {loading && reservations.length === 0 ? (
          <LoadingState message="Memuat data reservasi pasien..." rows={5} />
        ) : filteredReservations.length === 0 ? (
          <EmptyState
            title="Reservasi tidak ditemukan"
            description="Tidak ada data reservasi yang cocok dengan filter status atau tanggal yang dipilih."
            actionLabel="Reset Filter"
            onAction={resetFilters}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="rounded-l-xl px-4 py-3">Kode Reservasi</th>
                    <th className="px-4 py-3">Nama Pasien &amp; No. RM</th>
                    <th className="px-4 py-3">Dokter &amp; Poliklinik</th>
                    <th className="px-4 py-3">Jadwal &amp; Sesi</th>
                    <th className="px-4 py-3">No. Antrean</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="rounded-r-xl px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedReservations.map((res) => (
                    <tr key={res.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-4 font-extrabold text-[#0F3567]">{res.bookingCode}</td>
                      <td className="px-4 py-4">
                        <p className="font-bold text-[#0F3567]">{res.patientName}</p>
                        <p className="text-xs text-slate-500">{res.mrn}</p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-semibold text-[#0F3567]">{res.doctorName}</p>
                        <p className="text-xs text-slate-500">{res.clinicName}</p>
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        <p className="font-bold text-[#0F3567]">{formatDate(res.date)}</p>
                        <p className="text-slate-500">
                          {res.sessionName || 'Sesi Pagi'} ({res.timeSlot})
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex rounded-lg bg-[#EEF3FF] px-2.5 py-1 text-xs font-extrabold text-[#0F3567]">
                          {res.queueNumber || '-'}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-0.5">
                          <Badge
                            status={res.status}
                            dot={res.status === 'Menunggu' || res.status === 'Terkonfirmasi'}
                          >
                            {res.status}
                          </Badge>
                          {res.queueStatus && res.status === 'Check-In' && (
                            <p className="text-[11px] font-medium text-slate-500">
                              {res.queueStatus}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <Button
                          variant="softBlue"
                          size="sm"
                          icon={Eye}
                          onClick={() => setSelectedReservation(res)}
                        >
                          Detail
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredReservations.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="reservasi"
            />
          </>
        )}
      </div>

      <ReservationDetailModal
        open={Boolean(selectedReservation)}
        onClose={() => setSelectedReservation(null)}
        reservation={selectedReservation}
        onSaveStatus={handleSaveStatus}
        saving={saving}
      />
    </div>
  )
}

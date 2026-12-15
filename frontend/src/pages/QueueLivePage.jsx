import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Filter,
  Megaphone,
  RotateCw,
  Search,
  SkipForward,
  Stethoscope,
  UserRound,
  Volume2,
} from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { QueueDetailModal } from '../components/modals/QueueDetailModal'
import { USE_MOCK } from '../services/apiClient'
import { clinicService } from '../services/clinicService'
import { queueService } from '../services/queueService'

const STATUS_TABS = [
  { key: 'Menunggu', label: 'Menunggu' },
  { key: 'Sedang Diperiksa', label: 'Sedang Diperiksa' },
  { key: 'Selesai', label: 'Sudah Selesai' },
]

function getLocalTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function QueueLivePage() {
  const [queueItems, setQueueItems] = useState([])
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState('ALL')
  const [selectedDate, setSelectedDate] = useState(() => getLocalTodayIso())
  const [activeTab, setActiveTab] = useState('Menunggu')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [detailItem, setDetailItem] = useState(null)

  const todayIso = getLocalTodayIso()
  const isFutureDateSelected = !USE_MOCK && Boolean(selectedDate) && selectedDate > todayIso
  const isItemFuture = useCallback(
    (item) => !USE_MOCK && Boolean(item?.date) && item.date > todayIso,
    [todayIso]
  )

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [queueData, serviceData] = await Promise.all([
        queueService.getAll({ serviceId: selectedService, date: selectedDate }),
        clinicService.getAll(),
      ])
      setQueueItems(queueData)
      setServices(serviceData.filter((item) => item.status === 'Aktif'))
    } catch (err) {
      setError(err.message || 'Gagal memuat data antrean live.')
    } finally {
      setLoading(false)
    }
  }, [selectedService, selectedDate])

  useEffect(() => {
    let active = true
    Promise.all([
      queueService.getAll({ serviceId: selectedService, date: selectedDate }),
      clinicService.getAll(),
    ])
      .then(([queueData, serviceData]) => {
        if (!active) return
        setQueueItems(queueData)
        setServices(serviceData.filter((item) => item.status === 'Aktif'))
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat data antrean live.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedService, selectedDate])

  const currentCalling = useMemo(
    () =>
      queueItems.find((item) => item.status === 'Sedang Dipanggil') ||
      queueItems.find((item) => item.status === 'Sedang Diperiksa') ||
      null,
    [queueItems]
  )

  const nextWaiting = useMemo(
    () => queueItems.find((item) => item.status === 'Menunggu') || null,
    [queueItems]
  )

  const remainingWaitingCount = useMemo(
    () => queueItems.filter((item) => item.status === 'Menunggu').length,
    [queueItems]
  )

  const tabCounts = useMemo(
    () => ({
      Menunggu: queueItems.filter(
        (item) =>
          item.status === 'Menunggu' ||
          item.status === 'Sedang Dipanggil' ||
          item.status === 'Dilewati'
      ).length,
      'Sedang Diperiksa': queueItems.filter((item) => item.status === 'Sedang Diperiksa').length,
      Selesai: queueItems.filter((item) => item.status === 'Selesai').length,
    }),
    [queueItems]
  )

  const filteredQueue = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return queueItems.filter((item) => {
      const matchesTab =
        activeTab === 'Menunggu'
          ? item.status === 'Menunggu' ||
            item.status === 'Sedang Dipanggil' ||
            item.status === 'Dilewati'
          : item.status === activeTab

      if (!matchesTab) return false
      if (!query) return true
      return (
        item.queueNumber.toLowerCase().includes(query) ||
        item.patientName.toLowerCase().includes(query) ||
        item.mrn.toLowerCase().includes(query) ||
        item.bookingCode.toLowerCase().includes(query)
      )
    })
  }, [queueItems, activeTab, searchQuery])

  const handleStatusChange = async (id, nextStatus) => {
    setActionLoading(true)
    setError('')
    setFeedback('')
    try {
      const updated = await queueService.updateStatus(id, nextStatus)
      await loadData()
      if (detailItem?.id === id) {
        setDetailItem(updated)
      }
      setFeedback(`Status antrean ${updated.queueNumber} diperbarui menjadi "${updated.status}".`)
    } catch (err) {
      setError(err.message || 'Gagal memperbarui status antrean.')
    } finally {
      setActionLoading(false)
    }
  }

  const handleCallNext = async () => {
    if (isFutureDateSelected) return
    setActionLoading(true)
    setError('')
    setFeedback('')
    try {
      const called = await queueService.callNext(selectedService, selectedDate)
      await loadData()
      setFeedback(`Memanggil antrean berikutnya: ${called.queueNumber} (${called.patientName}).`)
    } catch (err) {
      setError(err.message || 'Tidak dapat memanggil antrean berikutnya.')
    } finally {
      setActionLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-white/70 p-4 sm:flex-row sm:items-center sm:px-5">
        <div>
          <div className="mb-1 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#1D5FAD]">
              Operasional Klinik
            </span>
            {USE_MOCK && (
              <>
                <span className="text-slate-300">•</span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D5FAD]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#1D5FAD]" />
                  Data Simulasi
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Manajemen Antrean Live
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!USE_MOCK && (
            <input
              id="queue-date-filter"
              type="date"
              aria-label="Tanggal Operasional Antrean"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value || getLocalTodayIso())}
              className="rounded-xl border border-slate-200/80 bg-[#F1F5FA] px-3 py-2 text-xs font-bold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none sm:text-sm"
            />
          )}

          <div className="relative">
            <Filter className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#0F3567]" />
            <select
              id="queue-clinic-filter"
              aria-label="Filter Poliklinik"
              value={selectedService}
              onChange={(e) => setSelectedService(e.target.value)}
              className="rounded-xl border border-slate-200/80 bg-[#F1F5FA] py-2 pr-8 pl-8 text-xs font-bold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none sm:text-sm"
            >
              <option value="ALL">Semua Poliklinik Aktif</option>
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            variant="softBlue"
            size="sm"
            icon={RotateCw}
            loading={loading}
            onClick={loadData}
          >
            Segarkan
          </Button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {isFutureDateSelected && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
          Menampilkan jadwal antrean mendatang sebagai informasi (read-only). Aksi pemanggilan dan
          pemeriksaan hanya tersedia pada tanggal kunjungan.
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          {feedback}
        </div>
      )}

      {loading && queueItems.length === 0 ? (
        <LoadingState message="Memuat panel antrean live..." rows={4} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 border-l-4 border-l-[#0F3567] bg-white p-6 shadow-xs lg:col-span-8">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F3567]">
                    <Megaphone className="h-4 w-4 text-[#1D5FAD]" />
                    Sedang Dipanggil
                  </span>
                  {currentCalling && (
                    <Badge status={currentCalling.status} dot>
                      {currentCalling.status === 'Sedang Dipanggil'
                        ? 'Dipanggil'
                        : currentCalling.status}
                    </Badge>
                  )}
                </div>

                {currentCalling ? (
                  <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl bg-[#F2F6FF] px-7 py-5 text-center sm:min-w-44">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Nomor Antrean
                      </span>
                      <span className="mt-1 text-4xl font-extrabold tracking-tight text-[#0F3567]">
                        {currentCalling.queueNumber}
                      </span>
                      <span className="mt-1.5 text-xs font-semibold text-[#1D5FAD]">
                        {currentCalling.room}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Nama Pasien
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-xl font-extrabold text-[#0F3567]">
                          {currentCalling.patientName}
                        </h2>
                        <span className="rounded-md bg-[#EEF3FF] px-2 py-0.5 text-[11px] font-bold text-[#1D5FAD]">
                          {currentCalling.mrn}
                        </span>
                      </div>

                      <div className="mt-3 rounded-xl bg-[#F4F7FC] p-3.5">
                        <div className="flex items-start gap-2.5">
                          <Stethoscope className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5FAD]" />
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[#0F3567]">
                              {currentCalling.doctorName}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              {currentCalling.clinicName} • Dipanggil pukul{' '}
                              {currentCalling.calledAt || '-'} WIB
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-[#F4F7FC] p-5 text-sm text-slate-600">
                    Belum ada pasien yang sedang dipanggil pada poliklinik terpilih. Klik{' '}
                    <span className="font-bold text-[#0F3567]">Panggil Antrean Berikutnya</span>{' '}
                    untuk memulai pemanggilan.
                  </div>
                )}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-2.5 rounded-2xl bg-[#F8FAFD] p-3 sm:grid-cols-4">
                <Button
                  variant="primary"
                  size="sm"
                  icon={Volume2}
                  loading={actionLoading}
                  disabled={!currentCalling || isFutureDateSelected || isItemFuture(currentCalling)}
                  onClick={() => handleStatusChange(currentCalling.id, 'Sedang Dipanggil')}
                  className="py-2.5"
                >
                  Panggil Pasien
                </Button>
                <Button
                  variant="mediumBlue"
                  size="sm"
                  icon={ClipboardCheck}
                  loading={actionLoading}
                  disabled={!currentCalling || isFutureDateSelected || isItemFuture(currentCalling)}
                  onClick={() => handleStatusChange(currentCalling.id, 'Sedang Diperiksa')}
                  className="py-2.5"
                >
                  Mulai Pemeriksaan
                </Button>
                <Button
                  variant="softBlue"
                  size="sm"
                  icon={CheckCircle2}
                  loading={actionLoading}
                  disabled={!currentCalling || isFutureDateSelected || isItemFuture(currentCalling)}
                  onClick={() => handleStatusChange(currentCalling.id, 'Selesai')}
                  className="py-2.5"
                >
                  Selesai Pelayanan
                </Button>
                <Button
                  variant="softYellow"
                  size="sm"
                  icon={SkipForward}
                  loading={actionLoading}
                  disabled={!currentCalling || isFutureDateSelected || isItemFuture(currentCalling)}
                  onClick={() => handleStatusChange(currentCalling.id, 'Dilewati')}
                  className="py-2.5"
                >
                  Lewati Antrean
                </Button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs lg:col-span-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
                    Antrean Berikutnya
                  </span>
                  {nextWaiting && <Badge variant="softBlue">Menunggu</Badge>}
                </div>

                {nextWaiting ? (
                  <div className="mt-4 rounded-2xl bg-[#F2F6FF] p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="text-3xl font-extrabold tracking-tight text-[#0F3567]">
                        {nextWaiting.queueNumber}
                      </h2>
                      <span className="text-right text-[11px] font-medium text-slate-500">
                        Check-in: {nextWaiting.registeredAt} WIB
                      </span>
                    </div>
                    <p className="mt-3 text-base font-bold text-[#0F3567]">
                      {nextWaiting.patientName}
                    </p>
                    <p className="text-xs text-slate-500">{nextWaiting.clinicName}</p>
                    <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D5FAD]">
                      <UserRound className="h-3.5 w-3.5" />
                      {nextWaiting.doctorName}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border border-dashed border-slate-200 bg-[#F4F7FC] p-5 text-xs text-slate-500">
                    Seluruh antrean menunggu pada filter ini telah diproses.
                  </div>
                )}
              </div>

              <div className="mt-5 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500">Sisa Antrean Poli Ini</span>
                  <span className="font-extrabold text-[#0F3567]">
                    {remainingWaitingCount} Pasien
                  </span>
                </div>
                <Button
                  variant="softBlue"
                  size="md"
                  icon={ArrowRight}
                  loading={actionLoading}
                  disabled={!nextWaiting || isFutureDateSelected || isItemFuture(nextWaiting)}
                  onClick={handleCallNext}
                  className="w-full"
                >
                  Panggil Antrean Berikutnya
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
            <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex flex-wrap gap-1 rounded-xl bg-[#F4F7FC] p-1">
                {STATUS_TABS.map((tab) => {
                  const active = activeTab === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
                        active
                          ? 'bg-white text-[#0F3567] shadow-xs'
                          : 'text-slate-500 hover:text-[#0F3567]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span className={active ? 'text-[#1D5FAD]' : 'text-slate-400'}>
                        ({tabCounts[tab.key] || 0})
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama atau no. antrean..."
                  className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            {filteredQueue.length === 0 ? (
              <EmptyState
                title="Tidak ada antrean pada status ini"
                description="Coba ubah tab status, filter poliklinik, atau kata kunci pencarian."
                actionLabel="Reset Pencarian"
                onAction={() => setSearchQuery('')}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="rounded-l-xl px-4 py-3">Nomor Antrean</th>
                      <th className="px-4 py-3">Nama Pasien</th>
                      <th className="px-4 py-3">Dokter &amp; Poliklinik</th>
                      <th className="px-4 py-3">Status Pasien</th>
                      <th className="rounded-r-xl px-4 py-3 text-right">Aksi Cepat</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredQueue.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4 font-extrabold text-[#0F3567]">
                          {item.queueNumber}
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-[#0F3567]">{item.patientName}</p>
                          <p className="text-xs text-slate-500">
                            {item.mrn} • {item.bookingCode} • Check-in {item.registeredAt} WIB
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-800">{item.doctorName}</p>
                          <p className="text-xs text-slate-500">{item.clinicName}</p>
                        </td>
                        <td className="px-4 py-4">
                          <Badge
                            status={item.status}
                            variant={item.status === 'Menunggu' ? 'softBlue' : undefined}
                          >
                            {item.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {!isFutureDateSelected &&
                              !isItemFuture(item) &&
                              (item.status === 'Menunggu' || item.status === 'Dilewati') && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={actionLoading}
                                  onClick={() => handleStatusChange(item.id, 'Sedang Dipanggil')}
                                >
                                  Panggil
                                </Button>
                              )}
                            {!isFutureDateSelected &&
                              !isItemFuture(item) &&
                              item.status === 'Sedang Dipanggil' && (
                                <Button
                                  variant="mediumBlue"
                                  size="sm"
                                  disabled={actionLoading}
                                  onClick={() => handleStatusChange(item.id, 'Sedang Diperiksa')}
                                >
                                  Mulai Periksa
                                </Button>
                              )}
                            {!isFutureDateSelected &&
                              !isItemFuture(item) &&
                              item.status === 'Sedang Diperiksa' && (
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={actionLoading}
                                  onClick={() => handleStatusChange(item.id, 'Selesai')}
                                >
                                  Selesai
                                </Button>
                              )}
                            <Button
                              variant="softBlue"
                              size="sm"
                              onClick={() => setDetailItem(item)}
                            >
                              Detail
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      <QueueDetailModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        item={detailItem}
        onUpdateStatus={handleStatusChange}
        updating={actionLoading}
        canOperate={!isFutureDateSelected && !isItemFuture(detailItem)}
      />
    </div>
  )
}

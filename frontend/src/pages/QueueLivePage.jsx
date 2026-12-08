import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CheckCircle2,
  Eye,
  Megaphone,
  Play,
  RotateCw,
  Search,
  SkipForward,
  Stethoscope,
} from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { QueueDetailModal } from '../components/modals/QueueDetailModal'
import { clinicService } from '../services/clinicService'
import { queueService } from '../services/queueService'

const STATUS_TABS = [
  { key: 'Menunggu', label: 'Menunggu' },
  { key: 'Sedang Diperiksa', label: 'Sedang Diperiksa' },
  { key: 'Selesai', label: 'Sudah Selesai' },
]

export function QueueLivePage() {
  const [queueItems, setQueueItems] = useState([])
  const [services, setServices] = useState([])
  const [selectedService, setSelectedService] = useState('ALL')
  const [activeTab, setActiveTab] = useState('Menunggu')
  const [searchQuery, setSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [detailItem, setDetailItem] = useState(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [queueData, serviceData] = await Promise.all([
        queueService.getAll({ serviceId: selectedService }),
        clinicService.getAll(),
      ])
      setQueueItems(queueData)
      setServices(serviceData.filter((item) => item.status === 'Aktif'))
    } catch (err) {
      setError(err.message || 'Gagal memuat data antrean live.')
    } finally {
      setLoading(false)
    }
  }, [selectedService])

  useEffect(() => {
    let active = true
    Promise.all([queueService.getAll({ serviceId: selectedService }), clinicService.getAll()])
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
  }, [selectedService])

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
    setActionLoading(true)
    setError('')
    setFeedback('')
    try {
      const called = await queueService.callNext(selectedService)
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
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Pemanggilan Antrean Real-Time
          </p>
          <p className="mt-0.5 text-sm text-slate-600">
            Kelola giliran panggilan pasien dan status pelayanan di setiap poliklinik.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            id="queue-clinic-filter"
            aria-label="Filter Poliklinik"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 shadow-xs focus:border-[#103766] focus:outline-none"
          >
            <option value="ALL">Semua Poliklinik Aktif</option>
            {services.map((srv) => (
              <option key={srv.id} value={srv.id}>
                {srv.name} ({srv.code})
              </option>
            ))}
          </select>

          <Button variant="secondary" size="sm" icon={RotateCw} loading={loading} onClick={loadData}>
            Segarkan
          </Button>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      {loading && queueItems.length === 0 ? (
        <LoadingState message="Memuat panel antrean live..." rows={4} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border-2 border-[#103766]/20 bg-gradient-to-br from-[#103766] to-[#0c2b52] p-5 text-white shadow-md lg:col-span-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold tracking-wider text-amber-300">
                    <Megaphone className="h-3.5 w-3.5" />
                    SEDANG DIPANGGIL
                  </span>
                  {currentCalling && <Badge variant="gold">{currentCalling.room}</Badge>}
                </div>

                {currentCalling ? (
                  <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-amber-400/35 bg-white/10 px-6 py-4 text-center">
                      <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-200">
                        Nomor Antrean
                      </span>
                      <span className="mt-1 text-3xl font-extrabold tracking-tight text-amber-300">
                        {currentCalling.queueNumber}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="truncate text-xl font-bold text-white">
                          {currentCalling.patientName}
                        </h2>
                        <Badge status={currentCalling.status} dot>
                          {currentCalling.status}
                        </Badge>
                      </div>
                      <p className="mt-1 text-xs text-blue-100">
                        No. RM: {currentCalling.mrn} • Kode: {currentCalling.bookingCode}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-amber-200">
                        {currentCalling.doctorName}
                      </p>
                      <p className="text-xs text-blue-100/90">
                        {currentCalling.clinicName} • Dipanggil pukul {currentCalling.calledAt || '-'} WIB
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-white/15 bg-white/5 p-4 text-sm text-blue-100">
                    Belum ada pasien yang sedang dipanggil pada poliklinik terpilih. Klik{' '}
                    <span className="font-semibold text-amber-300">Panggil Antrean Berikutnya</span>{' '}
                    untuk memulai pemanggilan.
                  </div>
                )}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-white/15 pt-4 sm:flex sm:flex-wrap">
                <Button
                  variant="gold"
                  size="sm"
                  icon={Megaphone}
                  loading={actionLoading}
                  disabled={!currentCalling}
                  onClick={() => handleStatusChange(currentCalling.id, 'Sedang Dipanggil')}
                >
                  Panggil Pasien
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  icon={Stethoscope}
                  loading={actionLoading}
                  disabled={!currentCalling}
                  onClick={() => handleStatusChange(currentCalling.id, 'Sedang Diperiksa')}
                >
                  Mulai Pemeriksaan
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={CheckCircle2}
                  loading={actionLoading}
                  disabled={!currentCalling}
                  onClick={() => handleStatusChange(currentCalling.id, 'Selesai')}
                >
                  Selesai Pelayanan
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={SkipForward}
                  loading={actionLoading}
                  disabled={!currentCalling}
                  onClick={() => handleStatusChange(currentCalling.id, 'Dilewati')}
                >
                  Lewati Antrean
                </Button>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-bold tracking-wider text-blue-700">
                    <Play className="h-3.5 w-3.5" />
                    ANTREAN BERIKUTNYA
                  </span>
                  {nextWaiting && <Badge variant="blue">{nextWaiting.priority}</Badge>}
                </div>

                {nextWaiting ? (
                  <div className="mt-4">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-3xl font-extrabold text-[#103766]">
                        {nextWaiting.queueNumber}
                      </h2>
                      <span className="text-xs text-slate-500">
                        Check-in {nextWaiting.registeredAt} WIB
                      </span>
                    </div>
                    <p className="mt-2 text-base font-bold text-slate-900">{nextWaiting.patientName}</p>
                    <p className="text-xs text-slate-600">
                      {nextWaiting.clinicName} • {nextWaiting.doctorName}
                    </p>
                    <p className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs text-slate-600">
                      {nextWaiting.complaint}
                    </p>
                  </div>
                ) : (
                  <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-5 text-sm text-slate-500">
                    Seluruh antrean menunggu pada filter ini telah diproses.
                  </div>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <Button
                  variant="primary"
                  size="md"
                  icon={Megaphone}
                  loading={actionLoading}
                  disabled={!nextWaiting}
                  onClick={handleCallNext}
                  className="w-full"
                >
                  Panggil Antrean Berikutnya
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap gap-2">
                {STATUS_TABS.map((tab) => {
                  const active = activeTab === tab.key
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setActiveTab(tab.key)}
                      className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                        active
                          ? 'bg-[#103766] text-white shadow-xs'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                          active ? 'bg-amber-400 text-[#091e3a]' : 'bg-white text-slate-700'
                        }`}
                      >
                        {tabCounts[tab.key] || 0}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari no. antrean, nama, atau RM..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:outline-none"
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
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <th className="pb-3 pr-4">No. Antrean</th>
                      <th className="pb-3 pr-4">Pasien</th>
                      <th className="pb-3 pr-4">Poliklinik & Dokter</th>
                      <th className="pb-3 pr-4">Waktu</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredQueue.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/80">
                        <td className="py-3.5 pr-4">
                          <span className="inline-flex rounded-lg bg-[#103766]/10 px-2.5 py-1 text-xs font-bold text-[#103766]">
                            {item.queueNumber}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-semibold text-slate-900">{item.patientName}</p>
                          <p className="text-xs text-slate-500">
                            {item.mrn} • Kode {item.bookingCode}
                          </p>
                        </td>
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-slate-800">{item.clinicName}</p>
                          <p className="text-xs text-slate-500">{item.doctorName}</p>
                        </td>
                        <td className="py-3.5 pr-4 text-xs text-slate-600">
                          <p>Daftar: {item.registeredAt}</p>
                          <p>Panggil: {item.calledAt || '-'}</p>
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge status={item.status} dot>
                            {item.status}
                          </Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <div className="inline-flex flex-wrap justify-end gap-1.5">
                            {(item.status === 'Menunggu' || item.status === 'Dilewati') && (
                              <Button
                                variant="gold"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item.id, 'Sedang Dipanggil')}
                              >
                                Panggil
                              </Button>
                            )}
                            {item.status === 'Sedang Dipanggil' && (
                              <Button
                                variant="accent"
                                size="sm"
                                disabled={actionLoading}
                                onClick={() => handleStatusChange(item.id, 'Sedang Diperiksa')}
                              >
                                Mulai Periksa
                              </Button>
                            )}
                            {item.status === 'Sedang Diperiksa' && (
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
                              variant="secondary"
                              size="sm"
                              icon={Eye}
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
      />
    </div>
  )
}

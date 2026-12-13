import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BriefcaseMedical,
  CalendarOff,
  Edit3,
  Eye,
  Plus,
  Search,
  ShieldCheck,
  Stethoscope,
  Trash2,
} from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { StatCard } from '../components/common/StatCard'
import { DoctorDetailModal } from '../components/modals/DoctorDetailModal'
import { DoctorFormModal } from '../components/modals/DoctorFormModal'
import { ServiceDetailModal } from '../components/modals/ServiceDetailModal'
import { ServiceFormModal } from '../components/modals/ServiceFormModal'
import { clinicService } from '../services/clinicService'
import { doctorService } from '../services/doctorService'
import { formatCurrency, getInitials } from '../utils/formatters'

export function DoctorsServicesPage() {
  const [activeTab, setActiveTab] = useState('doctors')
  const [doctors, setDoctors] = useState([])
  const [services, setServices] = useState([])
  const [queriedDoctors, setQueriedDoctors] = useState(null)
  const [queriedServices, setQueriedServices] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [doctorFormOpen, setDoctorFormOpen] = useState(false)
  const [editingDoctor, setEditingDoctor] = useState(null)
  const [viewingDoctor, setViewingDoctor] = useState(null)

  const [serviceFormOpen, setServiceFormOpen] = useState(false)
  const [editingService, setEditingService] = useState(null)
  const [viewingService, setViewingService] = useState(null)

  const [deleteTarget, setDeleteTarget] = useState(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 250)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const hasDoctorFilters =
    Boolean(debouncedSearch.trim()) || specialtyFilter !== 'ALL' || statusFilter !== 'ALL'
  const hasServiceFilters = Boolean(debouncedSearch.trim()) || statusFilter !== 'ALL'

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [doctorData, serviceData] = await Promise.all([
        doctorService.getAll(),
        clinicService.getAll(),
      ])
      setDoctors(doctorData)
      setServices(serviceData)

      if (activeTab === 'doctors' && hasDoctorFilters) {
        const filtered = await doctorService.getAll({
          search: debouncedSearch,
          specialty: specialtyFilter,
          status: statusFilter,
        })
        setQueriedDoctors(filtered)
      } else {
        setQueriedDoctors(null)
      }

      if (activeTab === 'services' && hasServiceFilters) {
        const filtered = await clinicService.getAll({
          search: debouncedSearch,
          status: statusFilter,
        })
        setQueriedServices(filtered)
      } else {
        setQueriedServices(null)
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat data dokter dan layanan poliklinik.')
    } finally {
      setLoading(false)
    }
  }, [activeTab, debouncedSearch, specialtyFilter, statusFilter, hasDoctorFilters, hasServiceFilters])

  useEffect(() => {
    let active = true
    Promise.all([doctorService.getAll(), clinicService.getAll()])
      .then(([doctorData, serviceData]) => {
        if (!active) return
        setDoctors(doctorData)
        setServices(serviceData)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat data dokter dan layanan poliklinik.')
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

    if (activeTab === 'doctors') {
      if (!hasDoctorFilters) {
        return () => {
          active = false
        }
      }

      doctorService
        .getAll({
          search: debouncedSearch,
          specialty: specialtyFilter,
          status: statusFilter,
        })
        .then((data) => {
          if (!active) return
          setQueriedDoctors(data)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err.message || 'Gagal memfilter data dokter.')
        })
    } else {
      if (!hasServiceFilters) {
        return () => {
          active = false
        }
      }

      clinicService
        .getAll({
          search: debouncedSearch,
          status: statusFilter,
        })
        .then((data) => {
          if (!active) return
          setQueriedServices(data)
          setError('')
        })
        .catch((err) => {
          if (!active) return
          setError(err.message || 'Gagal memfilter data layanan poliklinik.')
        })
    }

    return () => {
      active = false
    }
  }, [activeTab, debouncedSearch, specialtyFilter, statusFilter, hasDoctorFilters, hasServiceFilters])

  const specialties = useMemo(
    () => Array.from(new Set(doctors.map((item) => item.specialty).filter(Boolean))),
    [doctors]
  )

  const filteredDoctors = hasDoctorFilters && queriedDoctors !== null ? queriedDoctors : doctors
  const filteredServices = hasServiceFilters && queriedServices !== null ? queriedServices : services

  const handleDoctorSubmit = async (payload) => {
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      if (editingDoctor) {
        await doctorService.update(editingDoctor.id, payload)
        setFeedback(`Data dokter "${payload.name}" berhasil diperbarui.`)
      } else {
        await doctorService.create(payload)
        setFeedback(`Dokter baru "${payload.name}" berhasil ditambahkan.`)
      }
      setDoctorFormOpen(false)
      setEditingDoctor(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data dokter.')
    } finally {
      setSaving(false)
    }
  }

  const handleServiceSubmit = async (payload) => {
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      if (editingService) {
        await clinicService.update(editingService.id, payload)
        setFeedback(`Layanan "${payload.name}" berhasil diperbarui.`)
      } else {
        await clinicService.create(payload)
        setFeedback(`Layanan baru "${payload.name}" berhasil ditambahkan.`)
      }
      setServiceFormOpen(false)
      setEditingService(null)
      await loadData()
    } catch (err) {
      setError(err.message || 'Gagal menyimpan data layanan poliklinik.')
    } finally {
      setSaving(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      if (deleteTarget.type === 'doctor') {
        await doctorService.remove(deleteTarget.item.id)
        setFeedback(`Data dokter "${deleteTarget.item.name}" telah dihapus.`)
      } else {
        await clinicService.remove(deleteTarget.item.id)
        setFeedback(`Layanan "${deleteTarget.item.name}" telah dihapus.`)
      }
      setDeleteTarget(null)
      await loadData()
    } catch (err) {
      setDeleteTarget(null)
      setError(err.message || 'Gagal menghapus data.')
    } finally {
      setSaving(false)
    }
  }

  const activeDoctorsCount = doctors.filter((item) => item.status === 'Aktif').length
  const leaveDoctorsCount = doctors.filter((item) => item.status !== 'Aktif').length
  const activeDoctorsPct =
    doctors.length > 0 ? Math.round((activeDoctorsCount / doctors.length) * 100) : 0
  const activeServicesCount = services.filter((item) => item.status === 'Aktif').length
  const validSipCount = doctors.filter((item) => Boolean(item.sipNumber?.trim())).length
  const validSipPct =
    doctors.length > 0 ? Math.round((validSipCount / doctors.length) * 100) : 100

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-wider text-[#1D5FAD]">
          01 / Direktori Klinis &amp; Tenaga Medis
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#0F3567]">
          Manajemen Data Dokter &amp; Layanan
        </h1>
        <p className="mt-1 text-xs text-slate-500 sm:text-sm">
          Kelola profil tenaga medis, nomor Surat Izin Praktik (SIP), jadwal operasional poliklinik,
          serta daftar layanan medis yang tersedia.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="DOKTER AKTIF"
          value={activeDoctorsCount}
          subtitle={`Dari total ${doctors.length} dokter terdaftar`}
          donutPercent={activeDoctorsPct}
        />
        <StatCard
          title="SEDANG CUTI / IZIN"
          value={leaveDoctorsCount}
          inlineBadge="Terjadwal"
          inlineBadgeTone="gold"
          subtitle="Pengganti telah diatur"
          icon={CalendarOff}
          tone="gold"
        />
        <StatCard
          title="LAYANAN TERSEDIA"
          value={services.length}
          inlineBadge={`${activeServicesCount} Poliklinik`}
          inlineBadgeTone="blue"
          subtitle="Umum, Gigi, Anak, Kandungan"
          icon={BriefcaseMedical}
          tone="blue"
        />
        <StatCard
          variant="dark"
          title="VALIDITAS SIP AKTIF"
          value={`${validSipPct}%`}
          subtitle="Semua izin praktik terverifikasi"
          icon={ShieldCheck}
        />
      </div>

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {feedback && (
        <div className="rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          {feedback}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-[#F4F7FC] px-4 pt-3 pb-3 sm:flex-row sm:items-center sm:px-5 sm:pb-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setActiveTab('doctors')
                setStatusFilter('ALL')
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:rounded-b-none ${
                activeTab === 'doctors'
                  ? 'bg-white text-[#0F3567] shadow-xs'
                  : 'text-slate-500 hover:text-[#0F3567]'
              }`}
            >
              <Stethoscope className="h-4 w-4 text-[#1D5FAD]" />
              <span>Data Dokter</span>
              <span className="rounded-full bg-[#EBF2FF] px-2 py-0.5 text-[11px] font-bold text-[#1D5FAD]">
                {doctors.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('services')
                setStatusFilter('ALL')
                setSpecialtyFilter('ALL')
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all sm:rounded-b-none ${
                activeTab === 'services'
                  ? 'bg-white text-[#0F3567] shadow-xs'
                  : 'text-slate-500 hover:text-[#0F3567]'
              }`}
            >
              <BriefcaseMedical className="h-4 w-4 text-[#1D5FAD]" />
              <span>Data Layanan Poliklinik</span>
              <span className="rounded-full bg-[#EBF2FF] px-2 py-0.5 text-[11px] font-bold text-[#1D5FAD]">
                {services.length}
              </span>
            </button>
          </div>

          <div className="sm:pb-2.5">
            {activeTab === 'doctors' ? (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditingDoctor(null)
                  setDoctorFormOpen(true)
                }}
              >
                Tambah Dokter
              </Button>
            ) : (
              <Button
                variant="primary"
                size="sm"
                icon={Plus}
                onClick={() => {
                  setEditingService(null)
                  setServiceFormOpen(true)
                }}
              >
                Tambah Layanan
              </Button>
            )}
          </div>
        </div>

        <div className="p-5">
          <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  activeTab === 'doctors'
                    ? 'Cari nama dokter atau nomor SIP...'
                    : 'Cari nama poliklinik, kode poli, atau deskripsi...'
                }
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>

            {activeTab === 'doctors' && (
              <select
                value={specialtyFilter}
                onChange={(e) => setSpecialtyFilter(e.target.value)}
                aria-label="Filter spesialisasi dokter"
                className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:outline-none"
              >
                <option value="ALL">Semua Spesialisasi</option>
                {specialties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            )}

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status"
              className="rounded-xl border border-slate-200/80 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:outline-none"
            >
              <option value="ALL">Semua Status</option>
              <option value="Aktif">Aktif</option>
              {activeTab === 'doctors' && <option value="Cuti">Cuti</option>}
              <option value="Nonaktif">Nonaktif</option>
            </select>
          </div>

          {loading && doctors.length === 0 ? (
            <LoadingState message="Memuat data dokter dan layanan poliklinik..." rows={4} />
          ) : activeTab === 'doctors' ? (
            filteredDoctors.length === 0 ? (
              <EmptyState
                title="Data dokter tidak ditemukan"
                description="Coba ubah filter spesialisasi, status, atau kata kunci pencarian Anda."
                actionLabel="Reset Filter"
                onAction={() => {
                  setSearchQuery('')
                  setStatusFilter('ALL')
                  setSpecialtyFilter('ALL')
                }}
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[800px] text-left text-sm">
                    <thead>
                      <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        <th className="rounded-l-xl px-4 py-3">Foto &amp; Nama Dokter</th>
                        <th className="px-4 py-3">Spesialisasi / Poli</th>
                        <th className="px-4 py-3">Nomor SIP</th>
                        <th className="px-4 py-3">Hari Praktik</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="rounded-r-xl px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredDoctors.map((doc) => (
                        <tr key={doc.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-3">
                              {doc.photoUrl ? (
                                <img
                                  src={doc.photoUrl}
                                  alt={doc.name}
                                  className="h-10 w-10 rounded-full object-cover ring-2 ring-[#EEF3FF]"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-xs font-extrabold text-[#0F3567]">
                                  {getInitials(doc.name)}
                                </div>
                              )}
                              <div>
                                <p className="font-bold text-[#0F3567]">{doc.name}</p>
                                <p className="text-xs text-slate-500">{doc.specialty}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="inline-flex rounded-lg bg-[#EEF3FF] px-2.5 py-1 text-xs font-semibold text-[#174985]">
                              {doc.clinicName}
                            </span>
                          </td>
                          <td className="px-4 py-4 font-mono text-xs text-slate-600">
                            {doc.sipNumber}
                          </td>
                          <td className="px-4 py-4 text-xs">
                            <p className="font-semibold text-[#0F3567]">
                              {doc.practiceDays.join(', ')}
                            </p>
                            <p className="text-slate-500">{doc.practiceHours} WIB</p>
                          </td>
                          <td className="px-4 py-4">
                            <Badge status={doc.status} dot>
                              {doc.status}
                            </Badge>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingDoctor(doc)}
                                title="Lihat Detail"
                                aria-label={`Lihat detail ${doc.name}`}
                                className="rounded-lg p-2 text-[#1D5FAD] transition-colors hover:bg-[#EEF3FF]"
                              >
                                <Eye className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingDoctor(doc)
                                  setDoctorFormOpen(true)
                                }}
                                title="Edit Dokter"
                                aria-label={`Edit ${doc.name}`}
                                className="rounded-lg p-2 text-[#0F3567] transition-colors hover:bg-[#EEF3FF]"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget({ type: 'doctor', item: doc })}
                                title="Hapus Dokter"
                                aria-label={`Hapus ${doc.name}`}
                                className="rounded-lg p-2 text-rose-600 transition-colors hover:bg-rose-50"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-4 border-t border-slate-100 pt-3.5">
                  <p className="text-xs text-slate-500">
                    Menampilkan <span className="font-semibold text-slate-800">{filteredDoctors.length}</span> dari{' '}
                    <span className="font-semibold text-slate-800">{doctors.length}</span> data dokter
                  </p>
                </div>
              </>
            )
          ) : filteredServices.length === 0 ? (
            <EmptyState
              title="Layanan poliklinik tidak ditemukan"
              description="Tidak ada layanan poliklinik yang cocok dengan filter atau pencarian saat ini."
              actionLabel="Reset Filter"
              onAction={() => {
                setSearchQuery('')
                setStatusFilter('ALL')
              }}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[780px] text-left text-sm">
                  <thead>
                    <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <th className="rounded-l-xl px-4 py-3">Kode Poli</th>
                      <th className="px-4 py-3">Nama Layanan Poliklinik</th>
                      <th className="px-4 py-3">Estimasi Biaya</th>
                      <th className="px-4 py-3">Kuota Harian</th>
                      <th className="px-4 py-3">Status</th>
                      <th className="rounded-r-xl px-4 py-3 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredServices.map((srv) => (
                      <tr key={srv.id} className="hover:bg-slate-50/70">
                        <td className="px-4 py-4">
                          <span className="inline-flex rounded-lg bg-[#0F3567] px-2.5 py-1 text-xs font-bold text-white">
                            {srv.code}
                          </span>
                        </td>
                        <td className="px-4 py-4">
                          <p className="font-bold text-[#0F3567]">{srv.name}</p>
                          <p className="max-w-xs truncate text-xs text-slate-500">
                            {srv.description}
                          </p>
                        </td>
                        <td className="px-4 py-4 font-bold text-[#0F3567]">
                          {formatCurrency(srv.fee)}
                        </td>
                        <td className="px-4 py-4 text-slate-700">
                          <span className="font-bold text-[#0F3567]">{srv.dailyQuota}</span>{' '}
                          pasien/hari
                        </td>
                        <td className="px-4 py-4">
                          <Badge status={srv.status} dot>
                            {srv.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setViewingService(srv)}
                              title="Lihat Detail"
                              aria-label={`Lihat detail ${srv.name}`}
                              className="rounded-lg p-2 text-[#1D5FAD] transition-colors hover:bg-[#EEF3FF]"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingService(srv)
                                setServiceFormOpen(true)
                              }}
                              title="Edit Layanan"
                              aria-label={`Edit ${srv.name}`}
                              className="rounded-lg p-2 text-[#0F3567] transition-colors hover:bg-[#EEF3FF]"
                            >
                              <Edit3 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget({ type: 'service', item: srv })}
                              title="Hapus Layanan"
                              aria-label={`Hapus ${srv.name}`}
                              className="rounded-lg p-2 text-rose-600 transition-colors hover:bg-rose-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <p className="text-xs text-slate-500">
                  Menampilkan <span className="font-semibold text-slate-800">{filteredServices.length}</span> dari{' '}
                  <span className="font-semibold text-slate-800">{services.length}</span> layanan
                  poliklinik
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      <DoctorFormModal
        open={doctorFormOpen}
        onClose={() => {
          setDoctorFormOpen(false)
          setEditingDoctor(null)
        }}
        doctor={editingDoctor}
        services={services}
        onSubmit={handleDoctorSubmit}
        saving={saving}
      />

      <DoctorDetailModal
        open={Boolean(viewingDoctor)}
        onClose={() => setViewingDoctor(null)}
        doctor={viewingDoctor}
        onEdit={(doc) => {
          setEditingDoctor(doc)
          setDoctorFormOpen(true)
        }}
      />

      <ServiceFormModal
        open={serviceFormOpen}
        onClose={() => {
          setServiceFormOpen(false)
          setEditingService(null)
        }}
        service={editingService}
        onSubmit={handleServiceSubmit}
        saving={saving}
      />

      <ServiceDetailModal
        open={Boolean(viewingService)}
        onClose={() => setViewingService(null)}
        service={viewingService}
        onEdit={(srv) => {
          setEditingService(srv)
          setServiceFormOpen(true)
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        loading={saving}
        title={deleteTarget?.type === 'doctor' ? 'Hapus Data Dokter' : 'Hapus Layanan Poliklinik'}
        message={`Apakah Anda yakin ingin menghapus "${deleteTarget?.item?.name}"? Data yang dihapus tidak dapat dikembalikan.`}
      />
    </div>
  )
}

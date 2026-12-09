import { useCallback, useEffect, useMemo, useState } from 'react'
import { Activity, Eye, Search, UserCheck, Users } from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { PatientDetailModal } from '../components/modals/PatientDetailModal'
import { patientService } from '../services/patientService'
import { formatDate, getInitials } from '../utils/formatters'

const PAGE_SIZE = 5

export function PatientsPage() {
  const [patients, setPatients] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [genderFilter, setGenderFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [currentPage, setCurrentPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')
  const [selectedPatient, setSelectedPatient] = useState(null)

  const loadPatients = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const items = await patientService.getAll()
      setPatients(items)
    } catch (err) {
      setError(err.message || 'Gagal memuat data pasien klinik.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true
    patientService
      .getAll()
      .then((items) => {
        if (!active) return
        setPatients(items)
        setError('')
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat data pasien klinik.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const filteredPatients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return patients.filter((item) => {
      const matchesGender = genderFilter === 'ALL' || item.gender === genderFilter
      const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.mrn.toLowerCase().includes(query) ||
        item.nik.toLowerCase().includes(query) ||
        item.phone.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query)
      return matchesGender && matchesStatus && matchesQuery
    })
  }, [patients, searchQuery, genderFilter, statusFilter])

  const paginatedPatients = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredPatients.slice(start, start + PAGE_SIZE)
  }, [filteredPatients, currentPage])

  const summary = useMemo(() => {
    const activeCount = patients.filter((item) => item.status === 'Aktif').length
    const totalVisits = patients.reduce((sum, item) => sum + (item.totalVisits || 0), 0)
    return {
      total: patients.length,
      activeCount,
      totalVisits,
    }
  }, [patients])

  const handleSavePatient = async (id, payload) => {
    setSaving(true)
    setError('')
    setFeedback('')
    try {
      const updated = await patientService.update(id, payload)
      setPatients((prev) => prev.map((item) => (item.id === id ? updated : item)))
      setSelectedPatient(updated)
      setFeedback(`Profil pasien "${updated.name}" (${updated.mrn}) berhasil diperbarui.`)
    } catch (err) {
      setError(err.message || 'Gagal memperbarui data pasien.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <h2 className="text-lg font-bold text-[#103766]">Direktori Data Pasien</h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Kelola profil rekam medis pasien terdaftar. Klik baris pasien untuk melihat atau memperbarui data.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:min-w-[540px]">
          <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Pasien
              </p>
              <p className="mt-1 text-xl font-bold text-slate-900">{summary.total}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103766]/10 text-[#103766]">
              <Users className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Pasien Aktif
              </p>
              <p className="mt-1 text-xl font-bold text-emerald-700">{summary.activeCount}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserCheck className="h-4 w-4" />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3 shadow-xs">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Total Kunjungan
              </p>
              <p className="mt-1 text-xl font-bold text-blue-700">{summary.totalVisits}</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Activity className="h-4 w-4" />
            </div>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadPatients} />}

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
          {feedback}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nama pasien, No. RM, nomor telepon, atau email..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter jenis kelamin"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Jenis Kelamin</option>
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter status pasien"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Semua Status Pasien</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

        {loading && patients.length === 0 ? (
          <LoadingState message="Memuat daftar pasien terdaftar..." rows={5} />
        ) : filteredPatients.length === 0 ? (
          <EmptyState
            title="Data pasien tidak ditemukan"
            description="Tidak ada pasien yang sesuai dengan pencarian, jenis kelamin, atau status yang dipilih."
            actionLabel="Reset Filter"
            onAction={() => {
              setSearchQuery('')
              setGenderFilter('ALL')
              setStatusFilter('ALL')
              setCurrentPage(1)
            }}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[820px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-3 pr-4">Nama Pasien</th>
                    <th className="pb-3 pr-4">No. RM</th>
                    <th className="pb-3 pr-4">Nomor Telepon</th>
                    <th className="pb-3 pr-4">Email</th>
                    <th className="pb-3 pr-4">Jenis Kelamin</th>
                    <th className="pb-3 pr-4">Tgl. Registrasi</th>
                    <th className="pb-3">Status Pasien</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedPatients.map((patient) => (
                    <tr
                      key={patient.id}
                      onClick={() => setSelectedPatient(patient)}
                      className="cursor-pointer transition-colors hover:bg-blue-50/40"
                    >
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#103766]/10 text-xs font-bold text-[#103766]">
                            {getInitials(patient.name)}
                          </div>
                          <div>
                            <p className="font-semibold text-[#103766] hover:underline">
                              {patient.name}
                            </p>
                            <p className="text-xs text-slate-500">{patient.patientCategory}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 font-bold text-slate-800">{patient.mrn}</td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-slate-700">
                        {patient.phone}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">{patient.email}</td>
                      <td className="py-3.5 pr-4 text-xs font-medium text-slate-700">
                        {patient.gender}
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        {formatDate(patient.registrationDate || patient.birthDate)}
                      </td>
                      <td className="py-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <Badge status={patient.status} dot>
                            {patient.status}
                          </Badge>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              setSelectedPatient(patient)
                            }}
                            title={`Lihat detail ${patient.name}`}
                            aria-label={`Lihat detail ${patient.name}`}
                            className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#103766]"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              currentPage={currentPage}
              totalItems={filteredPatients.length}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              itemLabel="pasien"
            />
          </>
        )}
      </div>

      <PatientDetailModal
        open={Boolean(selectedPatient)}
        onClose={() => setSelectedPatient(null)}
        patient={selectedPatient}
        onSave={handleSavePatient}
        saving={saving}
      />
    </div>
  )
}

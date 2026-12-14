import { useCallback, useEffect, useMemo, useState } from 'react'
import { Eye, Search, ShieldCheck, Users } from 'lucide-react'
import { Badge } from '../components/common/Badge'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { PatientDetailModal } from '../components/modals/PatientDetailModal'
import { patientService } from '../services/patientService'
import { formatDate, getInitials } from '../utils/formatters'

const PAGE_SIZE = 5

const AVATAR_COLORS = [
  'bg-[#DBEAFE] text-[#0F3567]',
  'bg-[#E0E7FF] text-[#1D4ED8]',
  'bg-[#EBF2FF] text-[#0F3567]',
  'bg-[#FDE68A] text-[#78350F]',
  'bg-[#DBEAFE] text-[#174985]',
]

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
    const total = patients.length
    const activeCount = patients.filter((item) => item.status === 'Aktif').length
    const activePct = total > 0 ? ((activeCount / total) * 100).toFixed(1) : '0.0'
    return {
      total,
      activeCount,
      activePct,
      monthlyNew: Math.max(Math.round(total * 0.4), 1),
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
      return updated
    } catch (err) {
      setError(err.message || 'Gagal memperbarui data pasien.')
      throw err
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
        <div>
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
              Basis Data Klinis
            </span>
            <span className="text-xs font-medium text-slate-500">• Diperbarui Real-time</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3567]">
            Manajemen Data Pasien
          </h1>
          <p className="mt-1 text-xs text-slate-500 sm:text-sm">
            Daftar seluruh pasien terdaftar di sistem MediFlow
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 xl:min-w-[560px]">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#0F3567]">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Pasien
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-[#0F3567]">{summary.total}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Pasien Aktif
              </p>
              <div className="mt-0.5 flex items-baseline gap-1.5">
                <p className="text-xl font-extrabold text-[#0F3567]">{summary.activeCount}</p>
                <span className="text-[11px] font-bold text-[#1D5FAD]">{summary.activePct}%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-xs">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Registrasi Baru
              </p>
              <div className="mt-0.5 flex items-baseline gap-1">
                <p className="text-xl font-extrabold text-[#0F3567]">+{summary.monthlyNew}</p>
                <span className="text-[11px] font-medium text-slate-400">/bln</span>
              </div>
            </div>
            <svg className="h-8 w-14 shrink-0" viewBox="0 0 60 32" fill="none">
              <polyline
                points="2,26 14,18 24,21 38,11 48,14 58,4"
                stroke="#1D5FAD"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

      {error && <ErrorBanner message={error} onRetry={loadPatients} />}

      {feedback && (
        <div className="rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-semibold text-[#0F3567]">
          {feedback}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              placeholder="Cari nama pasien, No. Rekam Medis, atau email..."
              className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value)
              setCurrentPage(1)
            }}
            aria-label="Filter jenis kelamin"
            className="rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Jenis Kelamin: Semua</option>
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
            className="rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
          >
            <option value="ALL">Status Pasien: Semua</option>
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs">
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
                  <tr className="bg-[#F4F7FC] text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="rounded-l-xl px-4 py-3">Nama Pasien</th>
                    <th className="px-4 py-3">No. RM</th>
                    <th className="px-4 py-3">Nomor Telepon</th>
                    <th className="px-4 py-3">Email</th>
                    <th className="px-4 py-3">Jenis Kelamin</th>
                    <th className="px-4 py-3">Tgl. Registrasi</th>
                    <th className="px-4 py-3">Status Pasien</th>
                    <th className="rounded-r-xl px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedPatients.map((patient, idx) => (
                    <tr
                      key={patient.id}
                      onClick={() => setSelectedPatient(patient)}
                      className="cursor-pointer transition-colors hover:bg-[#F4F7FC]/70"
                    >
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                              AVATAR_COLORS[idx % AVATAR_COLORS.length]
                            }`}
                          >
                            {getInitials(patient.name)}
                          </div>
                          <p className="font-bold text-[#0F3567] hover:underline">{patient.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-4 font-bold text-[#1D5FAD]">{patient.mrn}</td>
                      <td className="px-4 py-4 text-xs font-medium text-slate-700">
                        {patient.phone || '-'}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">{patient.email}</td>
                      <td className="px-4 py-4 text-xs font-semibold text-slate-700">
                        {patient.gender}
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600">
                        {formatDate(patient.registrationDate || patient.birthDate)}
                      </td>
                      <td className="px-4 py-4">
                        <Badge status={patient.status} dot>
                          {patient.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedPatient(patient)
                          }}
                          title={`Lihat detail ${patient.name}`}
                          aria-label={`Lihat detail ${patient.name}`}
                          className="inline-flex rounded-full bg-[#EEF3FF] p-1.5 text-[#1D5FAD] transition-colors hover:bg-[#DCE8FF] hover:text-[#0F3567]"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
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

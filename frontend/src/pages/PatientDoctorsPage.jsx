import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, CalendarCheck, Clock, RefreshCw, Search, Stethoscope } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { patientPortalService } from '../services/patientPortalService'
import { getInitials } from '../utils/formatters'

const FILTER_CHIPS = [
  'Semua',
  'Poli Umum',
  'Poli Penyakit Dalam',
  'Poli Anak',
  'Poli Gigi & Mulut',
  'Poli Jantung',
  'Kandungan',
]

export function PatientDoctorsPage() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const initialPoliParam = searchParams.get('poli') || ''
  const [doctors, setDoctors] = useState([])
  const [clinics, setClinics] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedChip, setSelectedChip] = useState('Semua')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([patientPortalService.getDoctors(), patientPortalService.getClinics()])
      .then(([doctorData, clinicData]) => {
        if (!active) return
        setDoctors(doctorData)
        setClinics(clinicData)
        if (initialPoliParam) {
          const matched = clinicData.find((c) => c.id === initialPoliParam)
          if (matched && FILTER_CHIPS.includes(matched.name)) {
            setSelectedChip(matched.name)
          }
        }
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat direktori dokter.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [initialPoliParam])

  const filteredDoctors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return doctors.filter((doc) => {
      const matchesClinic = selectedChip === 'Semua' || doc.clinicName === selectedChip
      const matchesQuery =
        !query ||
        doc.name.toLowerCase().includes(query) ||
        doc.specialty.toLowerCase().includes(query) ||
        doc.clinicName.toLowerCase().includes(query)
      return matchesClinic && matchesQuery
    })
  }, [doctors, searchQuery, selectedChip])

  const handleBookDoctor = (doc) => {
    navigate(`/reservasi?poli=${doc.clinicId}&dokter=${doc.id}`, {
      state: { clinicId: doc.clinicId, doctorId: doc.id },
    })
  }

  return (
    <div className="w-full bg-[#F4F7FB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EBF2FF] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F3567]">
              <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
              Tim Medis Terverifikasi
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F3567] sm:text-4xl">
              Direktori Dokter &amp; Spesialis
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Temukan dokter spesialis berpengalaman sesuai kebutuhan medis Anda. Pantau jadwal
              praktik hari ini dan ketersediaan kuota antrean secara real-time.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
                <Stethoscope className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#0F3567]">24+</p>
                <p className="text-[11px] font-medium text-slate-500">Dokter Praktik</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDE68A] text-[#78350F]">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-[#0F3567]">98%</p>
                <p className="text-[11px] font-medium text-slate-500">Kuota Real-time</p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs sm:p-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="relative md:col-span-9">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama dokter, gelar spesialis (misal: Sp.PD, Sp.A, Sp.JP)..."
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={selectedChip}
                onChange={(e) => setSelectedChip(e.target.value)}
                aria-label="Filter poliklinik"
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm font-bold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              >
                <option value="Semua">Semua Poliklinik</option>
                {clinics.map((clinic) => (
                  <option key={clinic.id} value={clinic.name}>
                    {clinic.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {FILTER_CHIPS.map((chip) => {
              const active = selectedChip === chip
              return (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setSelectedChip(chip)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-[#0B2C5A] text-white shadow-xs'
                      : 'bg-[#F4F7FC] text-slate-600 hover:bg-[#EBF2FF] hover:text-[#0F3567]'
                  }`}
                >
                  {chip}
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <p className="text-slate-500">
            Menampilkan <strong className="font-bold text-[#0F3567]">{filteredDoctors.length}</strong>{' '}
            dokter tersedia
          </p>
          <span className="inline-flex items-center gap-1.5 font-medium text-[#1D5FAD]">
            <RefreshCw className="h-3.5 w-3.5" />
            Diperbarui otomatis setiap 30 detik
          </span>
        </div>

        {error && <ErrorBanner message={error} />}

        {loading ? (
          <LoadingState message="Memuat daftar dokter & jadwal poliklinik..." rows={4} />
        ) : filteredDoctors.length === 0 ? (
          <EmptyState
            title="Dokter tidak ditemukan"
            description="Tidak ada dokter yang sesuai dengan poliklinik atau kata kunci pencarian."
            actionLabel="Reset Filter"
            onAction={() => {
              setSearchQuery('')
              setSelectedChip('Semua')
            }}
          />
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredDoctors.map((doc) => {
              const isFull = doc.remainingQuota <= 0
              const isLow = !isFull && doc.remainingQuota <= 3
              return (
                <div
                  key={doc.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div>
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#EBF2FF] text-base font-extrabold text-[#0F3567]">
                        {getInitials(doc.name)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                          {doc.clinicName}
                        </p>
                        <h2 className="mt-0.5 truncate text-base font-extrabold text-[#0F3567]">
                          {doc.name}
                        </h2>
                        <p className="text-xs text-slate-500">{doc.specialty}</p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F4F7FC] px-3.5 py-2.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F3567]">
                        <Clock className="h-3.5 w-3.5 text-[#1D5FAD]" />
                        {doc.scheduleHours}
                      </span>
                      <Badge variant={isFull ? 'red' : isLow ? 'gold' : 'softBlue'} dot>
                        {isFull
                          ? 'Kuota Penuh'
                          : isLow
                            ? `Sisa ${doc.remainingQuota} Kuota`
                            : `Tersedia (${doc.remainingQuota} Kuota)`}
                      </Badge>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3 pt-1">
                    <span className="text-xs text-slate-500">
                      Ruang Konsultasi <strong className="text-[#0F3567]">{doc.room}</strong>
                    </span>
                    {isFull ? (
                      <Button variant="secondary" size="sm" disabled className="font-bold">
                        Kuota Penuh
                      </Button>
                    ) : (
                      <Button
                        variant="primary"
                        size="sm"
                        iconRight={ArrowRight}
                        onClick={() => handleBookDoctor(doc)}
                        className="font-bold"
                      >
                        Buat Reservasi
                      </Button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

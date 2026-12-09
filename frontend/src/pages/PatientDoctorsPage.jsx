import { useEffect, useMemo, useState } from 'react'
import { Calendar, CheckCircle2, Clock, MapPin, Search, Stethoscope, Users } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { patientPortalService } from '../services/patientPortalService'
import { formatCurrency, getInitials } from '../utils/formatters'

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
    <div className="w-full space-y-7 px-6 py-8 lg:px-10 xl:px-12">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
            Jadwal &amp; Ketersediaan Praktik
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#103766] sm:text-4xl">
            Direktori Dokter &amp; Spesialis
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Pilih dokter umum atau spesialis berdasarkan poliklinik serta cek sisa kuota sesi.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:w-auto">
          <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Users className="h-3.5 w-3.5 text-[#103766]" />
              Dokter Praktik
            </p>
            <p className="mt-1 text-2xl font-extrabold text-[#103766]">24+</p>
          </div>
          <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-xs">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              Kuota Real-time
            </p>
            <p className="mt-1 text-2xl font-extrabold text-emerald-700">98%</p>
          </div>
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama dokter atau spesialisasi..."
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={selectedChip}
            onChange={(e) => setSelectedChip(e.target.value)}
            aria-label="Filter poliklinik"
            className="rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm font-bold text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
          >
            <option value="Semua">Semua Poliklinik</option>
            {clinics.map((clinic) => (
              <option key={clinic.id} value={clinic.name}>
                {clinic.name}
              </option>
            ))}
          </select>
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
                    ? 'bg-[#103766] text-white shadow-xs'
                    : 'border border-slate-200 bg-[#F4F7FB] text-slate-600 hover:bg-slate-100'
                }`}
              >
                {chip}
              </button>
            )
          })}
        </div>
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
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredDoctors.map((doc) => {
            const isFull = doc.remainingQuota <= 0
            return (
              <div
                key={doc.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#103766] to-[#0c2b52] text-base font-extrabold text-amber-300 shadow-xs">
                      {getInitials(doc.name)}
                    </div>
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-[#103766]">
                        <Stethoscope className="h-3 w-3" />
                        {doc.clinicName}
                      </span>
                      <h2 className="mt-1.5 text-base font-extrabold text-slate-900">{doc.name}</h2>
                      <p className="text-xs font-semibold text-slate-500">{doc.specialty}</p>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 rounded-xl border border-slate-100 bg-[#F4F7FB] p-3.5 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <Calendar className="h-3.5 w-3.5 text-[#103766]" />
                        {doc.scheduleDays}
                      </span>
                      <Badge variant={isFull ? 'red' : doc.remainingQuota <= 3 ? 'gold' : 'emerald'}>
                        {isFull ? 'Kuota Penuh' : `Sisa ${doc.remainingQuota} Kuota`}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium text-slate-600">
                      <Clock className="h-3.5 w-3.5 text-[#103766]" />
                      {doc.scheduleHours}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                        <MapPin className="h-3.5 w-3.5 text-[#103766]" />
                        {doc.room}
                      </span>
                      <span className="font-extrabold text-[#103766]">{formatCurrency(doc.fee)}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-2">
                  {isFull ? (
                    <Button variant="secondary" disabled className="w-full font-bold">
                      Kuota Penuh
                    </Button>
                  ) : (
                    <Button
                      variant="primary"
                      onClick={() => handleBookDoctor(doc)}
                      className="w-full font-bold"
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
  )
}

import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Headphones,
  Info,
  MapPin,
  Phone,
  RotateCcw,
  ShieldCheck,
  Ticket,
} from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { usePatientAuth } from '../context/usePatientAuth'
import { USE_MOCK } from '../services/apiClient'
import { patientPortalService } from '../services/patientPortalService'
import { formatDate, getInitials } from '../utils/formatters'

const STEPS = [
  { id: 1, title: 'Pilih Poli & Layanan', short: 'LANGKAH 1' },
  { id: 2, title: 'Pilih Dokter Spesialis', short: 'LANGKAH 2' },
  { id: 3, title: 'Jadwal & Waktu', short: 'LANGKAH 3' },
  { id: 4, title: 'Konfirmasi Tiket', short: 'LANGKAH 4' },
]

function getLocalTodayDate() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

const UNAVAILABLE_SESSION_STATUSES = new Set([
  'tutup',
  'libur',
  'selesai',
  'penuh',
  'closed',
  'holiday',
  'completed',
  'cancelled',
])

function isPositiveInteger(value) {
  const num = Number(value)
  return Number.isInteger(num) && num > 0
}

function isSessionBookable(session) {
  if (!session) return false
  const hasValidId = USE_MOCK
    ? Boolean(String(session.id ?? '').trim())
    : isPositiveInteger(session.id)
  if (!hasValidId) return false
  if (Number(session.remaining ?? 0) <= 0) return false
  const normalizedStatus = String(session.status ?? '').trim().toLowerCase()
  return !UNAVAILABLE_SESSION_STATUSES.has(normalizedStatus)
}

function getBookableDatesForDoctor(doc) {
  if (!doc?.sessions?.length) return []
  const dates = doc.sessions
    .filter((s) => Boolean(s.date) && isSessionBookable(s))
    .map((s) => s.date)
  return Array.from(new Set(dates)).sort()
}

function pickValidDateAndSession(doc, preferredDate) {
  const fallbackDate = preferredDate || getLocalTodayDate()
  if (!doc?.sessions?.length) {
    return { date: fallbackDate, sessionId: '' }
  }

  if (USE_MOCK) {
    const firstBookable = doc.sessions.find(isSessionBookable)
    return {
      date: fallbackDate,
      sessionId: firstBookable ? firstBookable.id : '',
    }
  }

  const availableDates = getBookableDatesForDoctor(doc)
  const chosenDate = availableDates.includes(fallbackDate)
    ? fallbackDate
    : availableDates[0] || fallbackDate
  const firstOnDate = doc.sessions.find((s) => s.date === chosenDate && isSessionBookable(s))

  return {
    date: chosenDate,
    sessionId: firstOnDate ? firstOnDate.id : '',
  }
}

export function PatientReservationPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { patient } = usePatientAuth()

  const preselectedClinic = location.state?.clinicId || searchParams.get('poli') || ''
  const preselectedDoctor = location.state?.doctorId || searchParams.get('dokter') || ''

  const [clinics, setClinics] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [step, setStep] = useState(1)
  const [selectedClinicId, setSelectedClinicId] = useState('')
  const [selectedDoctorId, setSelectedDoctorId] = useState('')
  const [selectedDate, setSelectedDate] = useState(() => getLocalTodayDate())
  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [patientName, setPatientName] = useState(patient?.name || '')
  const [patientPhone, setPatientPhone] = useState(patient?.phone || '')
  const [complaint, setComplaint] = useState('')
  const [agreed, setAgreed] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([patientPortalService.getClinics(), patientPortalService.getDoctors()])
      .then(([clinicData, doctorData]) => {
        if (!active) return
        setClinics(clinicData)
        setDoctors(doctorData)

        const matchedClinic = preselectedClinic
          ? clinicData.find(
              (c) =>
                String(c.id) === String(preselectedClinic) ||
                String(c.code || '').toUpperCase() === String(preselectedClinic).toUpperCase()
            )
          : null

        const matchedPreselectedDoctor = preselectedDoctor
          ? doctorData.find(
              (d) =>
                (String(d.id) === String(preselectedDoctor) ||
                  String(d.doctorCode || '').toUpperCase() === String(preselectedDoctor).toUpperCase()) &&
                d.remainingQuota > 0
            )
          : null

        const targetDoc =
          matchedPreselectedDoctor ||
          (matchedClinic
            ? doctorData.find(
                (d) => String(d.clinicId) === String(matchedClinic.id) && d.remainingQuota > 0
              )
            : null) ||
          doctorData.find((d) => d.remainingQuota > 0) ||
          doctorData[0] ||
          null

        if (targetDoc) {
          setSelectedClinicId(targetDoc.clinicId)
          setSelectedDoctorId(targetDoc.id)
          const initialSelection = pickValidDateAndSession(targetDoc, getLocalTodayDate())
          setSelectedDate(initialSelection.date)
          setSelectedSessionId(initialSelection.sessionId)
        } else if (matchedClinic || clinicData[0]) {
          setSelectedClinicId((matchedClinic || clinicData[0]).id)
        }
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat data poliklinik dan dokter.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [preselectedClinic, preselectedDoctor])

  const selectedClinic = useMemo(
    () => clinics.find((c) => String(c.id) === String(selectedClinicId)) || clinics[0] || null,
    [clinics, selectedClinicId]
  )

  const clinicDoctors = useMemo(
    () => doctors.filter((d) => String(d.clinicId) === String(selectedClinic?.id)),
    [doctors, selectedClinic]
  )

  const selectedDoctor = useMemo(
    () =>
      clinicDoctors.find((d) => String(d.id) === String(selectedDoctorId)) ||
      clinicDoctors.find((d) => d.remainingQuota > 0) ||
      clinicDoctors[0] ||
      null,
    [selectedDoctorId, clinicDoctors]
  )

  const availableDates = useMemo(
    () => (USE_MOCK ? [] : getBookableDatesForDoctor(selectedDoctor)),
    [selectedDoctor]
  )

  const sessionsForSelectedDate = useMemo(() => {
    const allSessions = selectedDoctor?.sessions || []
    if (USE_MOCK) return allSessions
    return allSessions.filter((s) => s.date === selectedDate)
  }, [selectedDoctor, selectedDate])

  const selectedSession = useMemo(() => {
    if (!sessionsForSelectedDate.length) return null
    const exact = sessionsForSelectedDate.find(
      (s) => String(s.id) === String(selectedSessionId) && isSessionBookable(s)
    )
    return exact || sessionsForSelectedDate.find(isSessionBookable) || null
  }, [sessionsForSelectedDate, selectedSessionId])

  const estimatedQueue = useMemo(() => {
    if (!USE_MOCK || !selectedClinic) return null
    if (selectedClinic.id === 'POLI-PD') return 'A-014'
    const num = Number((selectedClinic.nextQueue || 'A-014').split('-')[1] || 14) + 1
    return `${selectedClinic.code}-${String(num).padStart(3, '0')}`
  }, [selectedClinic])

  const handleSelectClinic = (clinicId) => {
    setSelectedClinicId(clinicId)
    const availableDoc =
      doctors.find((d) => String(d.clinicId) === String(clinicId) && d.remainingQuota > 0) ||
      doctors.find((d) => String(d.clinicId) === String(clinicId))
    if (availableDoc) {
      setSelectedDoctorId(availableDoc.id)
      const next = pickValidDateAndSession(availableDoc, selectedDate)
      setSelectedDate(next.date)
      setSelectedSessionId(next.sessionId)
    } else {
      setSelectedDoctorId('')
      setSelectedSessionId('')
    }
  }

  const handleSelectDoctor = (doc) => {
    if (doc.remainingQuota <= 0) return
    setSelectedDoctorId(doc.id)
    const next = pickValidDateAndSession(doc, selectedDate)
    setSelectedDate(next.date)
    setSelectedSessionId(next.sessionId)
  }

  const handleDateChange = (nextDate) => {
    setSelectedDate(nextDate)
    const sessions = selectedDoctor?.sessions || []
    const firstValid = USE_MOCK
      ? sessions.find(isSessionBookable)
      : sessions.find((s) => s.date === nextDate && isSessionBookable(s))
    setSelectedSessionId(firstValid ? firstValid.id : '')
  }

  const handleResetAll = () => {
    setStep(1)
    setComplaint('')
    setError('')
  }

  const handleConfirmTicket = async () => {
    setError('')
    if (!selectedClinic || !selectedDoctor || !selectedSession || !selectedDate) {
      setError('Mohon lengkapi pilihan poliklinik, dokter, tanggal, dan sesi praktik yang tersedia.')
      return
    }
    if (selectedDate < getLocalTodayDate()) {
      setError('Tanggal kunjungan tidak boleh lebih awal dari hari ini.')
      return
    }
    if (!isSessionBookable(selectedSession)) {
      setError('Sesi praktik yang dipilih sudah penuh atau tidak tersedia.')
      return
    }
    if (!USE_MOCK) {
      if (!isPositiveInteger(selectedSession.id)) {
        setError('ID jadwal praktik tidak valid. Silakan pilih ulang sesi praktik.')
        return
      }
      if (selectedSession.date !== selectedDate) {
        setError('Sesi praktik tidak sesuai dengan tanggal kunjungan yang dipilih. Silakan pilih ulang sesi.')
        return
      }
    }
    if (!patientName.trim()) {
      setError('Mohon isi nama lengkap pasien pada langkah konfirmasi.')
      return
    }
    if (!agreed) {
      setError('Silakan centang persetujuan kebenaran data reservasi terlebih dahulu.')
      return
    }

    setSubmitting(true)
    try {
      const payload = USE_MOCK
        ? {
            clinicId: selectedClinic.id,
            clinicName: selectedClinic.name,
            doctorId: selectedDoctor.id,
            doctorName: selectedDoctor.name,
            date: selectedDate,
            sessionLabel: selectedSession.label,
            timeSlot: selectedSession.time,
            patientName: patientName.trim(),
            mrn: patient?.mrn || 'MF-88219',
            phone: patientPhone,
            complaint,
          }
        : {
            schedule_id: Number(selectedSession.id),
            patient_name: patientName.trim(),
          }

      const created = await patientPortalService.createReservation(payload)
      navigate(`/tiket/${encodeURIComponent(created.bookingCode)}`, {
        state: { ticket: created },
      })
    } catch (err) {
      setError(err.message || 'Gagal mengonfirmasi tiket reservasi.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <LoadingState message="Menyiapkan formulir reservasi poliklinik..." rows={5} />
      </div>
    )
  }

  return (
    <div className="w-full bg-[#F4F7FB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EBF2FF] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F3567]">
              <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
              Registrasi Mandiri Pasien
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[#0F3567] sm:text-4xl">
              Reservasi Konsultasi Klinik
            </h1>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Atur jadwal kunjungan rawat jalan dengan alokasi kuota cerdas dan estimasi nomor
              antrean tanpa antre fisik.
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#EEF3FF] px-3.5 py-2 text-xs font-semibold text-[#1D5FAD]">
            <ShieldCheck className="h-4 w-4" />
            Informasi Layanan Klinik • Data Simulasi
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STEPS.map((item) => {
            const isCurrent = step === item.id
            const isDone = step > item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-4 text-left shadow-xs transition-all hover:border-[#0F3567]/30"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                      isDone || isCurrent
                        ? 'bg-[#0B2C5A] text-white'
                        : 'bg-[#EBF2FF] text-[#1D5FAD]'
                    }`}
                  >
                    {isDone ? <Check className="h-4 w-4" /> : item.id}
                  </div>
                  <div className="min-w-0">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${
                        isDone || isCurrent ? 'text-[#1D5FAD]' : 'text-slate-400'
                      }`}
                    >
                      {item.short}
                    </p>
                    <p
                      className={`truncate text-xs font-extrabold ${
                        isDone || isCurrent ? 'text-[#0F3567]' : 'text-slate-500'
                      }`}
                    >
                      {item.title}
                    </p>
                  </div>
                </div>
                <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isDone || isCurrent ? 'w-full bg-[#0B2C5A]' : 'w-0'
                    }`}
                  />
                </div>
              </button>
            )
          })}
        </div>

        {error && <ErrorBanner message={error} />}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6 lg:col-span-8">
            {step === 1 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B2C5A] text-xs font-extrabold text-white">
                      1
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F3567]">
                        Pilih Poli &amp; Layanan
                      </h2>
                      <p className="text-xs text-slate-500">
                        Pilih unit poliklinik yang sesuai dengan keluhan Anda
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {clinics.map((clinic) => {
                    const selected = clinic.id === selectedClinicId
                    return (
                      <button
                        key={clinic.id}
                        type="button"
                        onClick={() => handleSelectClinic(clinic.id)}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          selected
                            ? 'border-2 border-[#0B2C5A] bg-[#F2F6FF]'
                            : 'border-transparent bg-[#F4F7FC] hover:bg-[#EEF3FF]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-lg bg-[#0B2C5A] px-2.5 py-0.5 text-[11px] font-bold text-white">
                            {clinic.code}
                          </span>
                        </div>
                        <h3 className="mt-3 text-sm font-extrabold text-[#0F3567]">
                          {clinic.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-500">
                          {clinic.shortDesc}
                        </p>
                        <p className="mt-2 text-[11px] font-semibold text-[#1D5FAD]">
                          {clinic.room} • Antrean Aktif: {clinic.currentQueue}
                        </p>
                      </button>
                    )
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <Button
                    variant="primary"
                    iconRight={ArrowRight}
                    onClick={() => setStep(2)}
                    className="font-bold"
                  >
                    Lanjut ke Pilih Dokter
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B2C5A] text-xs font-extrabold text-white">
                      2
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F3567]">
                        Pilih Dokter Spesialis
                      </h2>
                      <p className="text-xs text-slate-500">
                        Dokter yang bertugas untuk{' '}
                        <strong className="font-bold text-[#0F3567]">{selectedClinic?.name}</strong>
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
                    <Info className="h-3.5 w-3.5 text-[#1D5FAD]" />
                    Informasi Jadwal dan Kuota
                  </span>
                </div>

                <div className="space-y-3">
                  {clinicDoctors.map((doc) => {
                    const selected = doc.id === selectedDoctor?.id
                    const isFull = doc.remainingQuota <= 0
                    return (
                      <button
                        key={doc.id}
                        type="button"
                        disabled={isFull}
                        onClick={() => handleSelectDoctor(doc)}
                        className={`flex w-full flex-col justify-between gap-4 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                          isFull
                            ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                            : selected
                              ? 'border-2 border-[#0B2C5A] bg-[#F2F6FF]'
                              : 'border-transparent bg-[#F4F7FC] hover:bg-[#EEF3FF]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#DBEAFE] text-sm font-extrabold text-[#0F3567]">
                            {getInitials(doc.name)}
                          </div>
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-sm font-extrabold text-[#0F3567]">{doc.name}</h3>
                              <span className="rounded-md bg-[#EBF2FF] px-2 py-0.5 text-[10px] font-bold text-[#1D5FAD]">
                                {doc.specialty}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500">{doc.scheduleDays}</p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5 text-[#1D5FAD]" />
                                {doc.room}
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5 text-[#1D5FAD]" />
                                {doc.scheduleHours}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end">
                          <Badge variant={isFull ? 'red' : 'softBlue'} dot>
                            {isFull ? 'Kuota Penuh' : `Tersedia: ${doc.remainingQuota} Kuota`}
                          </Badge>
                          <div
                            className={`flex h-6 w-6 items-center justify-center rounded-full ${
                              selected ? 'bg-[#0B2C5A] text-white' : 'bg-[#DCE8FF]'
                            }`}
                          >
                            {selected && <Check className="h-3.5 w-3.5" />}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="softBlue" onClick={() => setStep(1)} className="font-bold">
                    Kembali
                  </Button>
                  <Button
                    variant="primary"
                    iconRight={ArrowRight}
                    onClick={() => setStep(3)}
                    className="font-bold"
                  >
                    Lanjut ke Jadwal &amp; Waktu
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B2C5A] text-xs font-extrabold text-white">
                    3
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F3567]">Jadwal &amp; Waktu</h2>
                    <p className="text-xs text-slate-500">
                      Tentukan tanggal kunjungan serta sesi praktik dokter pilihan Anda
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-[#0F3567]">
                    <Calendar className="h-4 w-4 text-[#1D5FAD]" />
                    Tanggal Kunjungan
                  </label>
                  <input
                    type="date"
                    min={getLocalTodayDate()}
                    value={selectedDate}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-4 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
                  />
                  {!USE_MOCK && availableDates.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {availableDates.map((dateOpt) => {
                        const activeDate = dateOpt === selectedDate
                        return (
                          <button
                            key={dateOpt}
                            type="button"
                            onClick={() => handleDateChange(dateOpt)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                              activeDate
                                ? 'bg-[#0B2C5A] text-white'
                                : 'bg-[#EEF3FF] text-[#1D5FAD] hover:bg-[#DCE8FF]'
                            }`}
                          >
                            {formatDate(dateOpt)}
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-[#0F3567]">
                    <Clock className="h-4 w-4 text-[#1D5FAD]" />
                    Pilih Sesi Praktik Tersedia
                  </label>
                  {sessionsForSelectedDate.length === 0 ? (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs font-medium text-amber-800">
                      Tidak ada sesi praktik tersedia pada tanggal {formatDate(selectedDate)}.
                      Silakan pilih tanggal lain yang tersedia.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {sessionsForSelectedDate.map((session) => {
                        const bookable = isSessionBookable(session)
                        const active = selectedSession?.id === session.id
                        return (
                          <button
                            key={session.id}
                            type="button"
                            disabled={!bookable}
                            onClick={() => setSelectedSessionId(session.id)}
                            className={`rounded-2xl border p-4 text-left transition-all ${
                              !bookable
                                ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                                : active
                                  ? 'border-2 border-[#0B2C5A] bg-[#F2F6FF]'
                                  : 'border-transparent bg-[#F4F7FC] hover:bg-[#EEF3FF]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-extrabold text-[#0F3567]">
                                {session.label}
                              </span>
                              <Badge variant={bookable ? 'softBlue' : 'red'}>
                                {bookable ? `Sisa ${session.remaining}` : session.status || 'Penuh'}
                              </Badge>
                            </div>
                            <p className="mt-1 text-xs font-semibold text-slate-500">
                              {session.time}
                            </p>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="softBlue" onClick={() => setStep(2)} className="font-bold">
                    Kembali
                  </Button>
                  <Button
                    variant="primary"
                    iconRight={ArrowRight}
                    onClick={() => setStep(4)}
                    className="font-bold"
                  >
                    Lanjut ke Konfirmasi Tiket
                  </Button>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B2C5A] text-xs font-extrabold text-white">
                    4
                  </span>
                  <div>
                    <h2 className="text-base font-extrabold text-[#0F3567]">Konfirmasi Tiket</h2>
                    <p className="text-xs text-slate-500">
                      Lengkapi data kontak pasien dan keluhan singkat sebelum menerbitkan tiket
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Nama Lengkap Pasien
                    </label>
                    <input
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Nomor WhatsApp / Telepon
                    </label>
                    <input
                      type="text"
                      value={USE_MOCK ? patientPhone : patientPhone || '-'}
                      readOnly={!USE_MOCK}
                      disabled={!USE_MOCK}
                      onChange={(e) => setPatientPhone(e.target.value)}
                      className={
                        USE_MOCK
                          ? 'w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none'
                          : 'w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500'
                      }
                    />
                    {!USE_MOCK && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Mengikuti nomor telepon pada profil akun pasien (ubah melalui halaman Profil).
                      </p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Keluhan Singkat (Opsional)
                    </label>
                    <textarea
                      rows={3}
                      value={USE_MOCK ? complaint : ''}
                      readOnly={!USE_MOCK}
                      disabled={!USE_MOCK}
                      onChange={(e) => setComplaint(e.target.value)}
                      placeholder={
                        USE_MOCK
                          ? 'Contoh: Kontrol tekanan darah rutin atau demam sejak 2 hari lalu...'
                          : 'Catatan keluhan belum disimpan oleh sistem backend pada versi ini.'
                      }
                      className={
                        USE_MOCK
                          ? 'w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none'
                          : 'w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 placeholder:text-slate-400'
                      }
                    />
                    {!USE_MOCK && (
                      <p className="mt-1 text-[11px] text-slate-500">
                        Belum didukung penyimpanan keluhan pada reservasi API; sampaikan keluhan saat
                        konsultasi dengan dokter.
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <Button variant="softBlue" onClick={() => setStep(3)} className="font-bold">
                    Kembali
                  </Button>
                  <span className="text-xs font-medium text-slate-500">
                    Periksa ringkasan di sebelah kanan lalu klik Konfirmasi Tiket.
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200/70 border-t-4 border-t-[#0B2C5A] bg-white p-5 shadow-md">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                    Ringkasan Reservasi
                  </p>
                  <h2 className="mt-0.5 text-base font-extrabold text-[#0F3567]">
                    Tiket Rencana Kunjungan
                  </h2>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#0F3567]">
                  <Ticket className="h-4 w-4" />
                </div>
              </div>

              <div className="mt-4 rounded-2xl bg-[#F2F6FF] p-4 text-center">
                {USE_MOCK ? (
                  <>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                      Estimasi Nomor Antrean Anda
                    </p>
                    <p className="mt-1 text-4xl font-extrabold tracking-tight text-[#0B2C5A]">
                      {estimatedQueue}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {selectedClinic?.waitingCount ?? 3} pasien sedang dalam antrean aktif sebelum
                      sesi ini
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                      Nomor Antrean Resmi
                    </p>
                    <p className="mt-1.5 text-sm font-extrabold text-[#0B2C5A]">
                      Ditetapkan Setelah Konfirmasi
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Nomor antrean resmi akan diterbitkan otomatis setelah reservasi berhasil
                      dikonfirmasi.
                    </p>
                  </>
                )}
              </div>

              <div className="mt-4 space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Poliklinik:</span>
                  <span className="text-right font-bold text-[#0F3567]">
                    {selectedClinic?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Dokter:</span>
                  <span className="text-right font-bold text-[#0F3567]">
                    {selectedDoctor?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Tanggal:</span>
                  <span className="text-right font-bold text-[#0F3567]">
                    {formatDate(selectedDate)}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Sesi Praktik:</span>
                  <span className="text-right font-bold text-[#0F3567]">
                    {selectedSession ? `${selectedSession.time}` : '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="text-slate-500">Lokasi Klinik:</span>
                  <span className="text-right font-bold text-[#0F3567]">
                    {selectedDoctor?.room || selectedClinic?.room || 'Ruang 102'}
                  </span>
                </div>
              </div>

              <label className="mt-4 flex cursor-pointer items-start gap-2 border-t border-slate-100 pt-4 text-[11px] text-slate-600">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B2C5A] focus:ring-[#0B2C5A]"
                />
                <span>
                  Saya menyetujui data reservasi telah benar serta bersedia hadir tepat waktu sesuai
                  nomor urut yang dialokasikan.
                </span>
              </label>

              <div className="mt-4 space-y-2">
                <Button
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  iconRight={ArrowRight}
                  onClick={handleConfirmTicket}
                  className="w-full font-bold"
                >
                  Konfirmasi Tiket
                </Button>
                <Button
                  variant="softBlue"
                  size="sm"
                  icon={RotateCcw}
                  onClick={handleResetAll}
                  className="w-full font-bold"
                >
                  Ubah Dari Awal
                </Button>
              </div>

              <div className="mt-4 flex items-start gap-2.5 border-t border-slate-100 pt-3.5 text-[11px] text-slate-600">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <p>
                  Gejala darurat atau sesak napas berat? Jangan menunggu reservasi, segera ke{' '}
                  <strong className="text-rose-600">IGD 24 Jam</strong> atau hubungi 1500-119.
                </p>
              </div>
            </div>

            <a
              href="https://wa.me/628132018560"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-between gap-3 rounded-2xl bg-[#EEF3FF] p-4 text-xs transition-colors hover:bg-[#DCE8FF]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#0F3567]">
                  <Headphones className="h-4 w-4" />
                </div>
                <div>
                  <p className="font-extrabold text-[#0F3567]">Butuh Panduan Khusus?</p>
                  <p className="text-[11px] text-slate-500">Hubungi petugas CS Reservasi</p>
                </div>
              </div>
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-[#0F3567]">
                <Phone className="h-3.5 w-3.5" />
              </div>
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

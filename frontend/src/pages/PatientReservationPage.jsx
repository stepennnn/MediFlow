import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Headphones,
  MapPin,
  RotateCcw,
  Stethoscope,
} from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { usePatientAuth } from '../context/usePatientAuth'
import { patientPortalService } from '../services/patientPortalService'
import { formatCurrency, formatDate } from '../utils/formatters'

const STEPS = [
  { id: 1, title: 'Pilih Poli & Layanan', short: 'LANGKAH 1' },
  { id: 2, title: 'Pilih Dokter Spesialis', short: 'LANGKAH 2' },
  { id: 3, title: 'Jadwal & Waktu', short: 'LANGKAH 3' },
  { id: 4, title: 'Konfirmasi Tiket', short: 'LANGKAH 4' },
]

export function PatientReservationPage() {
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const { patient } = usePatientAuth()

  const preselectedClinic = location.state?.clinicId || searchParams.get('poli') || 'POLI-PD'
  const preselectedDoctor = location.state?.doctorId || searchParams.get('dokter') || ''

  const [clinics, setClinics] = useState([])
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const [step, setStep] = useState(preselectedDoctor ? 3 : 1)
  const [selectedClinicId, setSelectedClinicId] = useState(preselectedClinic)
  const [selectedDoctorId, setSelectedDoctorId] = useState(preselectedDoctor || 'PDOK-01')
  const [selectedDate, setSelectedDate] = useState('2026-12-08')
  const [selectedSessionId, setSelectedSessionId] = useState('')
  const [patientName, setPatientName] = useState(patient?.name || 'Bpk. Ahmad Fauzi')
  const [patientPhone, setPatientPhone] = useState(patient?.phone || '0812-3456-7890')
  const [complaint, setComplaint] = useState('')
  const [agreed, setAgreed] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([patientPortalService.getClinics(), patientPortalService.getDoctors()])
      .then(([clinicData, doctorData]) => {
        if (!active) return
        setClinics(clinicData)
        setDoctors(doctorData)

        const targetDoc =
          doctorData.find((d) => d.id === preselectedDoctor && d.remainingQuota > 0) ||
          doctorData.find((d) => d.clinicId === preselectedClinic && d.remainingQuota > 0) ||
          doctorData.find((d) => d.remainingQuota > 0)

        if (targetDoc) {
          setSelectedClinicId(targetDoc.clinicId)
          setSelectedDoctorId(targetDoc.id)
          if (targetDoc.sessions?.[0]) {
            setSelectedSessionId(targetDoc.sessions[0].id)
          }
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
    () => clinics.find((c) => c.id === selectedClinicId) || clinics[0] || null,
    [clinics, selectedClinicId]
  )

  const clinicDoctors = useMemo(
    () => doctors.filter((d) => d.clinicId === selectedClinicId),
    [doctors, selectedClinicId]
  )

  const selectedDoctor = useMemo(
    () =>
      doctors.find((d) => d.id === selectedDoctorId) ||
      clinicDoctors.find((d) => d.remainingQuota > 0) ||
      clinicDoctors[0] ||
      null,
    [doctors, selectedDoctorId, clinicDoctors]
  )

  const selectedSession = useMemo(() => {
    if (!selectedDoctor?.sessions?.length) return null
    return (
      selectedDoctor.sessions.find((s) => s.id === selectedSessionId) ||
      selectedDoctor.sessions[0]
    )
  }, [selectedDoctor, selectedSessionId])

  const estimatedQueue = useMemo(() => {
    if (!selectedClinic) return 'A-014'
    if (selectedClinic.id === 'POLI-PD') return 'A-014'
    const num = Number((selectedClinic.nextQueue || 'A-014').split('-')[1] || 14) + 1
    return `${selectedClinic.code}-${String(num).padStart(3, '0')}`
  }, [selectedClinic])

  const handleSelectClinic = (clinicId) => {
    setSelectedClinicId(clinicId)
    const availableDoc = doctors.find((d) => d.clinicId === clinicId && d.remainingQuota > 0)
    if (availableDoc) {
      setSelectedDoctorId(availableDoc.id)
      setSelectedSessionId(availableDoc.sessions?.[0]?.id || '')
    }
  }

  const handleSelectDoctor = (doc) => {
    if (doc.remainingQuota <= 0) return
    setSelectedDoctorId(doc.id)
    setSelectedSessionId(doc.sessions?.[0]?.id || '')
  }

  const handleResetAll = () => {
    setStep(1)
    setComplaint('')
    setError('')
  }

  const handleConfirmTicket = async () => {
    setError('')
    if (!selectedClinic || !selectedDoctor || !selectedSession || !selectedDate) {
      setError('Mohon lengkapi pilihan poliklinik, dokter, tanggal, dan sesi praktik.')
      return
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
      const created = await patientPortalService.createReservation({
        clinicId: selectedClinic.id,
        clinicName: selectedClinic.name,
        doctorId: selectedDoctor.id,
        doctorName: selectedDoctor.name,
        date: selectedDate,
        sessionLabel: selectedSession.label,
        timeSlot: selectedSession.time,
        patientName,
        mrn: patient?.mrn || 'MF-88219',
        phone: patientPhone,
        complaint,
      })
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
      <div className="w-full px-6 py-10 lg:px-10 xl:px-12">
        <LoadingState message="Menyiapkan formulir reservasi poliklinik..." rows={5} />
      </div>
    )
  }

  const feeAmount = selectedDoctor?.fee || selectedClinic?.fee || 250000

  return (
    <div className="w-full space-y-6 px-6 py-8 lg:px-10 xl:px-12">
      <div>
        <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
          Reservasi Rawat Jalan
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-[#103766] sm:text-4xl">
          Buat Reservasi Poliklinik
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Lengkapi 4 langkah berikut untuk mendapatkan E-Tiket antrean digital MediFlow.
        </p>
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
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                isCurrent
                  ? 'border-[#103766] bg-[#103766] text-white shadow-sm'
                  : isDone
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200/90 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold ${
                  isCurrent
                    ? 'bg-amber-400 text-[#103766]'
                    : isDone
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600'
                }`}
              >
                {isDone ? <Check className="h-4 w-4" /> : item.id}
              </div>
              <div className="min-w-0">
                <p
                  className={`text-[11px] font-bold uppercase tracking-wider ${
                    isCurrent ? 'text-blue-200' : 'text-slate-400'
                  }`}
                >
                  {item.short}
                </p>
                <p className="truncate text-xs font-extrabold">{item.title}</p>
              </div>
            </button>
          )
        })}
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6 lg:col-span-7">
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#103766]">
                  LANGKAH 1: Pilih Poli &amp; Layanan
                </h2>
                <p className="text-xs text-slate-500">
                  Pilih unit poliklinik yang sesuai dengan keluhan atau tujuan konsultasi Anda.
                </p>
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
                          ? 'border-[#103766] bg-blue-50/70 ring-2 ring-[#103766]/15'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-[#103766] px-2.5 py-1 text-xs font-extrabold text-white">
                          {clinic.code}
                        </span>
                        <span className="text-xs font-extrabold text-[#103766]">
                          {formatCurrency(clinic.fee)}
                        </span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-slate-900">{clinic.name}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {clinic.shortDesc}
                      </p>
                      <p className="mt-2 text-xs font-bold text-slate-500">
                        {clinic.room} • Antrean Aktif: {clinic.currentQueue}
                      </p>
                    </button>
                  )
                })}
              </div>

              <div className="flex justify-end pt-3">
                <Button variant="primary" onClick={() => setStep(2)} className="font-bold">
                  Lanjut ke Pilih Dokter
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#103766]">
                  LANGKAH 2: Pilih Dokter Spesialis
                </h2>
                <p className="text-xs text-slate-500">
                  Dokter praktik yang tersedia untuk layanan{' '}
                  <strong className="text-[#103766]">{selectedClinic?.name}</strong>.
                </p>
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
                      className={`flex w-full flex-col justify-between gap-3 rounded-2xl border p-4 text-left transition-all sm:flex-row sm:items-center ${
                        isFull
                          ? 'cursor-not-allowed border-slate-200 bg-slate-50 opacity-60'
                          : selected
                            ? 'border-[#103766] bg-blue-50/70 ring-2 ring-[#103766]/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#103766] text-xs font-bold text-amber-300">
                          <Stethoscope className="h-5 w-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-slate-900">{doc.name}</h3>
                          <p className="text-xs font-medium text-slate-600">{doc.specialty}</p>
                          <p className="mt-1 text-xs text-slate-500">
                            {doc.scheduleDays} • {doc.scheduleHours} • {doc.room}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-1 sm:items-end">
                        <Badge variant={isFull ? 'red' : 'emerald'}>
                          {isFull ? 'Kuota Penuh' : `Sisa ${doc.remainingQuota} Kuota`}
                        </Badge>
                        <span className="text-xs font-extrabold text-[#103766]">
                          {formatCurrency(doc.fee)}
                        </span>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="flex items-center justify-between pt-3">
                <Button variant="secondary" onClick={() => setStep(1)} className="font-bold">
                  Kembali
                </Button>
                <Button variant="primary" onClick={() => setStep(3)} className="font-bold">
                  Lanjut ke Jadwal &amp; Waktu
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-[#103766]">
                  LANGKAH 3: Jadwal &amp; Waktu
                </h2>
                <p className="text-xs text-slate-500">
                  Tentukan tanggal kunjungan serta sesi praktik dokter yang Anda inginkan.
                </p>
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Calendar className="h-4 w-4 text-[#103766]" />
                  Tanggal Kunjungan
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-4 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-700">
                  <Clock className="h-4 w-4 text-[#103766]" />
                  Pilih Sesi Praktik Tersedia
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(selectedDoctor?.sessions || []).map((session) => {
                    const active = selectedSession?.id === session.id
                    return (
                      <button
                        key={session.id}
                        type="button"
                        disabled={session.remaining <= 0}
                        onClick={() => setSelectedSessionId(session.id)}
                        className={`rounded-2xl border p-4 text-left transition-all ${
                          active
                            ? 'border-[#103766] bg-blue-50/70 ring-2 ring-[#103766]/15'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-extrabold text-[#103766]">{session.label}</span>
                          <Badge variant={session.remaining > 0 ? 'emerald' : 'red'}>
                            Sisa {session.remaining}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs font-semibold text-slate-600">{session.time}</p>
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between pt-3">
                <Button variant="secondary" onClick={() => setStep(2)} className="font-bold">
                  Kembali
                </Button>
                <Button variant="primary" onClick={() => setStep(4)} className="font-bold">
                  Lanjut ke Konfirmasi Tiket
                </Button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#103766]">
                  LANGKAH 4: Konfirmasi Tiket
                </h2>
                <p className="text-xs text-slate-500">
                  Lengkapi data kontak pasien dan keluhan singkat sebelum menerbitkan tiket.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Nama Lengkap Pasien
                  </label>
                  <input
                    type="text"
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Nomor WhatsApp / Telepon
                  </label>
                  <input
                    type="text"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Keluhan Singkat (Opsional)
                  </label>
                  <textarea
                    rows={3}
                    value={complaint}
                    onChange={(e) => setComplaint(e.target.value)}
                    placeholder="Contoh: Kontrol tekanan darah rutin atau demam sejak 2 hari lalu..."
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <Button variant="secondary" onClick={() => setStep(3)} className="font-bold">
                  Kembali
                </Button>
                <span className="text-xs font-semibold text-slate-500">
                  Periksa panel ringkasan di sebelah kanan lalu klik Konfirmasi Tiket.
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md">
            <div className="bg-[#103766] px-5 py-4 text-white">
              <h2 className="text-base font-extrabold">Ringkasan Reservasi</h2>
              <p className="text-xs text-blue-200">Tiket Rencana Kunjungan</p>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-center">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Estimasi Nomor Antrean Anda
                </p>
                <p className="mt-1 text-4xl font-extrabold text-[#103766]">{estimatedQueue}</p>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  Antrean aktif saat ini:{' '}
                  <strong className="font-extrabold text-[#103766]">
                    {selectedClinic?.currentQueue || 'A-012'}
                  </strong>{' '}
                  • {selectedClinic?.waitingCount ?? 2} pasien menunggu
                </p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-500">Poliklinik</span>
                  <span className="text-right font-bold text-slate-900">
                    {selectedClinic?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-500">Dokter</span>
                  <span className="text-right font-bold text-slate-900">
                    {selectedDoctor?.name || '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-500">Tanggal</span>
                  <span className="text-right font-bold text-slate-800">
                    {formatDate(selectedDate)}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-500">Sesi Praktik</span>
                  <span className="text-right font-bold text-slate-800">
                    {selectedSession ? `${selectedSession.label} (${selectedSession.time})` : '-'}
                  </span>
                </div>
                <div className="flex justify-between gap-3">
                  <span className="font-medium text-slate-500">Lokasi Klinik</span>
                  <span className="inline-flex items-center gap-1 text-right font-bold text-slate-800">
                    <MapPin className="h-3.5 w-3.5 text-[#103766]" />
                    {selectedDoctor?.room || selectedClinic?.room || 'Ruang 102'}
                  </span>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 pt-3.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium text-slate-600">Jasa Konsultasi Spesialis</span>
                  <span className="font-bold text-slate-900">{formatCurrency(feeAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-slate-600">Biaya Administrasi &amp; Antrean</span>
                  <span className="font-extrabold text-emerald-700">Termasuk (Gratis)</span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-sm">
                  <span className="font-extrabold text-[#103766]">Total Estimasi</span>
                  <span className="font-extrabold text-[#103766]">
                    {formatCurrency(feeAmount)}
                  </span>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-slate-200 bg-[#F4F7FB] p-3 text-xs text-slate-600">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#103766] focus:ring-[#103766]"
                />
                <span>
                  Saya menyatakan data reservasi benar dan bersedia hadir 15 menit sebelum jadwal
                  pelayanan dimulai.
                </span>
              </label>

              <div className="space-y-2 pt-1">
                <Button
                  variant="primary"
                  size="lg"
                  loading={submitting}
                  onClick={handleConfirmTicket}
                  className="w-full font-bold"
                >
                  Konfirmasi Tiket
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={RotateCcw}
                  onClick={handleResetAll}
                  className="w-full font-bold"
                >
                  Ubah Dari Awal
                </Button>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 text-xs text-rose-900">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <div>
              <p className="font-extrabold">Peringatan Kondisi Darurat</p>
              <p className="mt-0.5 leading-relaxed text-rose-800">
                Jika mengalami nyeri dada hebat, sesak napas, atau kegawatdaruratan medis, segera
                menuju IGD 24 Jam atau hubungi <strong>1500-119</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 text-xs shadow-xs">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#103766]">
                <Headphones className="h-4 w-4" />
              </div>
              <div>
                <p className="font-extrabold text-slate-900">Butuh Bantuan CS?</p>
                <p className="text-slate-500">WhatsApp +62 811-2345-6789</p>
              </div>
            </div>
            <a
              href="https://wa.me/6281123456789"
              target="_blank"
              rel="noreferrer"
              className="font-extrabold text-[#103766] hover:underline"
            >
              Chat CS
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}

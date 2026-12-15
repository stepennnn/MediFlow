import { useEffect, useState } from 'react'
import {
  ArrowRight,
  Baby,
  BriefcaseMedical,
  Clock,
  Info,
  Search,
  Smile,
  Stethoscope,
  X,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { USE_MOCK } from '../services/apiClient'
import { patientPortalService } from '../services/patientPortalService'
import { formatDate } from '../utils/formatters'

function getPanelVisual(clinicName) {
  const lower = String(clinicName || '').toLowerCase()
  if (lower.includes('anak')) {
    return { Icon: Baby, boxClass: 'bg-[#FDE68A] text-[#78350F]' }
  }
  if (lower.includes('gigi')) {
    return { Icon: Smile, boxClass: 'bg-[#EBF2FF] text-[#1D5FAD]' }
  }
  if (lower.includes('umum')) {
    return { Icon: BriefcaseMedical, boxClass: 'bg-[#EBF2FF] text-[#1D5FAD]' }
  }
  return { Icon: Stethoscope, boxClass: 'bg-[#EBF2FF] text-[#1D5FAD]' }
}

function formatLocalTodayIndonesian() {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date())
}

export function PatientQueuePage() {
  const [bookingCode, setBookingCode] = useState(USE_MOCK ? '#MF-992014' : '')
  const [searchResult, setSearchResult] = useState(null)
  const [panels, setPanels] = useState([])
  const [searching, setSearching] = useState(false)
  const [panelsLoading, setPanelsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const requests = USE_MOCK
      ? [
          patientPortalService.getLiveQueuePanels(),
          patientPortalService.lookupBookingQueue('#MF-992014'),
        ]
      : [patientPortalService.getLiveQueuePanels()]

    Promise.all(requests)
      .then(([panelList, initialResult]) => {
        if (!active) return
        setPanels(panelList)
        if (initialResult) {
          setSearchResult(initialResult)
        }
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat panel antrean klinik.')
      })
      .finally(() => {
        if (active) setPanelsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleLookup = async (event) => {
    event.preventDefault()
    setSearching(true)
    setError('')
    try {
      const result = await patientPortalService.lookupBookingQueue(bookingCode)
      setSearchResult(result)
    } catch (err) {
      setSearchResult(null)
      setError(err.message || 'Kode booking tidak ditemukan.')
    } finally {
      setSearching(false)
    }
  }

  return (
    <div className="w-full bg-[#F4F7FB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 inline-flex flex-wrap items-center gap-2 rounded-full bg-[#EBF2FF] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F3567]">
              <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
              <span>Status Antrean</span>
              <span className="text-slate-300">/</span>
              <span className="font-semibold text-slate-600 normal-case">
                {formatLocalTodayIndonesian()}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#0F3567] sm:text-4xl">
              Pantau Antrean Klinik
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Lacak giliran panggilan poliklinik secara langsung dari mana saja tanpa harus menunggu
              di ruang tunggu.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3 shadow-xs">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Jam Operasional Hari Ini
              </p>
              <p className="text-sm font-extrabold text-[#0F3567]">
                {USE_MOCK ? '07:30 – 20:00 WIB' : 'Mengikuti jadwal operasional klinik'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs sm:p-6">
          <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={bookingCode}
                onChange={(e) => setBookingCode(e.target.value)}
                placeholder="Masukkan kode booking (contoh: #MF-992014)"
                className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-3 pr-4 pl-11 text-sm font-semibold text-[#0F3567] placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
            <Button
              type="submit"
              size="lg"
              loading={searching}
              iconRight={ArrowRight}
              className="px-6 font-bold"
            >
              Cek Status
            </Button>
          </form>

          {error && (
            <div className="mt-4">
              <ErrorBanner message={error} />
            </div>
          )}

          {searchResult && (
            <div className="mt-5 rounded-2xl border border-slate-200/80 bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#0B2C5A] text-sm font-extrabold leading-tight text-white">
                    {searchResult.queueNumber}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-extrabold text-[#0F3567]">
                        {searchResult.patientName}
                      </h2>
                      <span className="rounded-md bg-[#EBF2FF] px-2 py-0.5 text-[11px] font-bold text-[#1D5FAD]">
                        {searchResult.bookingCode}
                      </span>
                      <span className="rounded-md bg-[#F4F7FC] px-2 py-0.5 text-[11px] font-semibold text-slate-500">
                        No. RM: {searchResult.mrn}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {searchResult.clinicName} • {searchResult.doctorName}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#F4F7FC] px-3 py-1 text-[11px] font-semibold text-slate-600">
                    Reservasi:{' '}
                    <strong className="font-bold text-[#0F3567]">
                      {searchResult.reservationStatus}
                    </strong>
                  </span>
                  <span className="rounded-full bg-[#DBEAFE] px-3 py-1 text-[11px] font-bold text-[#174985]">
                    {searchResult.queueStatus}
                  </span>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Tanggal &amp; Jam
                  </p>
                  <p className="mt-1 text-xs font-bold text-[#0F3567]">
                    {searchResult.date ? formatDate(searchResult.date) : '-'} •{' '}
                    {searchResult.timeSlot || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Sedang Dipanggil
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#0F3567]">
                    {searchResult.currentCalling || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Antrean Berikutnya
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#0F3567]">
                    {searchResult.nextQueue || '-'}
                  </p>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Antrean di Depan
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#0F3567]">
                    {searchResult.aheadCount ?? '-'}
                  </p>
                </div>

                <div className="col-span-2 flex items-end justify-between gap-2 sm:col-span-1">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      Keterangan
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-slate-500">
                      {USE_MOCK
                        ? 'Informasi Layanan Klinik • Data Simulasi'
                        : 'Informasi Layanan Klinik'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSearchResult(null)}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#0F3567]"
                  >
                    <X className="h-3.5 w-3.5" />
                    Tutup
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <div>
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                01 / Status Poliklinik
              </p>
              <h2 className="mt-0.5 text-xl font-extrabold text-[#0F3567]">
                Panel Antrean Langsung Hari Ini
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <Info className="h-3.5 w-3.5 text-[#1D5FAD]" />
              {USE_MOCK ? 'Informasi Layanan Klinik • Data Simulasi' : 'Informasi Layanan Klinik'}
            </span>
          </div>

          {panelsLoading ? (
            <LoadingState message="Memuat panel antrean poliklinik..." rows={2} />
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {panels.map((panel) => {
                const { Icon, boxClass } = getPanelVisual(panel.clinicName)
                const panelBadge = panel.status || (USE_MOCK ? 'Aktif' : 'Antrean Klinik')
                return (
                  <div
                    key={panel.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${boxClass}`}
                        >
                          <Icon className="h-4 w-4" />
                        </div>
                        <span className="rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[11px] font-bold text-[#1D5FAD]">
                          {panelBadge}
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-sm font-extrabold text-[#0F3567]">
                        {panel.clinicName || '-'}
                      </h3>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {panel.doctorName || panel.room || '-'}
                      </p>

                      <div className="mt-4 rounded-xl bg-[#F2F6FF] p-3.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          Sedang Dipanggil
                        </p>
                        <div className="mt-1 flex items-baseline justify-between gap-2">
                          <p className="text-2xl font-extrabold tracking-tight text-[#0F3567]">
                            {panel.currentNumber || '-'}
                          </p>
                          <span className="text-[11px] font-semibold text-[#1D5FAD]">
                            {panel.room || '-'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-xl bg-[#F8FAFD] px-3.5 py-2.5 text-xs">
                      <div>
                        <p className="text-[10px] text-slate-400">Berikutnya</p>
                        <p className="font-extrabold text-[#0F3567]">
                          {panel.nextNumber || '-'}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-slate-400">Sisa Antrean</p>
                        <p className="font-extrabold text-[#0F3567]">
                          {panel.remaining === null || panel.remaining === undefined
                            ? '-'
                            : `${panel.remaining} Pasien`}
                        </p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#0B2C5A] p-6 text-white shadow-md sm:flex-row sm:items-center sm:px-7">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
              Informasi Kehadiran
            </p>
            <h2 className="mt-1 text-lg font-extrabold">
              Harap tiba 15 menit sebelum nomor Anda dipanggil
            </h2>
            <p className="mt-1 text-xs text-blue-200/85">
              Jika nomor antrean terlewat, silakan melapor ke meja resepsionis untuk penjadwalan
              ulang giliran.
            </p>
          </div>
          <Link to="/reservasi" className="shrink-0">
            <Button
              size="md"
              className="bg-[#FDE68A] font-extrabold text-[#0B2C5A] hover:bg-[#FCD34D]"
            >
              Daftar Antrean Baru
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}

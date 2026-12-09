import { useEffect, useState } from 'react'
import { CalendarCheck, Clock, MapPin, Search, Users, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { patientPortalService } from '../services/patientPortalService'
import { formatDate } from '../utils/formatters'

export function PatientQueuePage() {
  const [bookingCode, setBookingCode] = useState('#MF-992014')
  const [searchResult, setSearchResult] = useState(null)
  const [panels, setPanels] = useState([])
  const [searching, setSearching] = useState(false)
  const [panelsLoading, setPanelsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([
      patientPortalService.getLiveQueuePanels(),
      patientPortalService.lookupBookingQueue('#MF-992014'),
    ])
      .then(([panelList, initialResult]) => {
        if (!active) return
        setPanels(panelList)
        setSearchResult(initialResult)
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
    <div className="w-full space-y-8 px-6 py-8 lg:px-10 xl:px-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
            Pelacak Antrean Publik
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-[#103766] sm:text-4xl">
            Pantau Antrean Klinik
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Masukkan kode booking Anda untuk melihat posisi giliran dan nomor yang sedang dipanggil.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-xs">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Clock className="h-3.5 w-3.5 text-[#103766]" />
            JAM OPERASIONAL HARI INI
          </p>
          <p className="mt-1 text-base font-extrabold text-[#103766]">07:30 – 20:00 WIB</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs sm:p-6">
        <form onSubmit={handleLookup} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value)}
              placeholder="Masukkan kode booking (contoh: #MF-992014)"
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-3 pr-4 pl-11 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>
          <Button type="submit" size="lg" loading={searching} className="font-bold">
            Cek Status
          </Button>
        </form>

        {error && (
          <div className="mt-4">
            <ErrorBanner message={error} />
          </div>
        )}

        {searchResult && (
          <div className="mt-6 rounded-2xl border border-blue-200 bg-[#F4F7FB] p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 min-w-24 flex-col items-center justify-center rounded-2xl bg-[#103766] px-4 text-white shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    No. Antrean
                  </span>
                  <span className="text-2xl font-extrabold text-amber-300">
                    {searchResult.queueNumber}
                  </span>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-extrabold text-slate-900">
                      {searchResult.patientName}
                    </h2>
                    <Badge variant="navy">{searchResult.bookingCode}</Badge>
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-slate-600">
                    No. RM: <span className="font-extrabold text-[#103766]">{searchResult.mrn}</span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-slate-800">
                    {searchResult.clinicName} • {searchResult.doctorName}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Badge status={searchResult.reservationStatus} dot>
                  Reservasi: {searchResult.reservationStatus}
                </Badge>
                <Badge status={searchResult.queueStatus} dot>
                  {searchResult.queueStatus}
                </Badge>
                <Button variant="ghost" size="sm" icon={X} onClick={() => setSearchResult(null)}>
                  Tutup
                </Button>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Tanggal &amp; Jam
                </p>
                <p className="mt-1 text-sm font-extrabold text-slate-900">
                  {formatDate(searchResult.date)}
                </p>
                <p className="text-xs text-slate-500">{searchResult.timeSlot}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Sedang Dipanggil
                </p>
                <p className="mt-1 text-xl font-extrabold text-amber-600">
                  {searchResult.currentCalling}
                </p>
                <p className="text-xs text-slate-500">{searchResult.room}</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Antrean Berikutnya
                </p>
                <p className="mt-1 text-xl font-extrabold text-[#103766]">
                  {searchResult.nextQueue}
                </p>
                <p className="text-xs text-slate-500">Bersiap menuju poli</p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Antrean di Depan
                </p>
                <p className="mt-1 text-xl font-extrabold text-emerald-700">
                  {searchResult.aheadCount}
                </p>
                <p className="text-xs text-slate-500">Pasien menunggu giliran</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="mb-4">
          <h2 className="text-xl font-extrabold text-[#103766]">
            Panel Antrean Langsung Hari Ini
          </h2>
          <p className="text-xs font-medium text-slate-500">
            Nomor yang sedang dipanggil dan sisa antrean aktif di setiap poliklinik
          </p>
        </div>

        {panelsLoading ? (
          <LoadingState message="Memuat panel antrean poliklinik..." rows={2} />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {panels.map((panel) => (
              <div
                key={panel.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-[#103766]">{panel.clinicName}</h3>
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                      Aktif
                    </span>
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3.5 w-3.5" />
                    {panel.room}
                  </p>
                  <div className="mt-4 rounded-xl bg-[#F4F7FB] px-4 py-3 text-center">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      Sedang Dipanggil
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#103766]">
                      {panel.currentNumber}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="text-slate-600">
                    Berikutnya:{' '}
                    <strong className="font-extrabold text-[#103766]">{panel.nextNumber}</strong>
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                    <Users className="h-3.5 w-3.5" />
                    Sisa {panel.remaining}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#103766] to-[#0c2b52] p-6 text-white shadow-md sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-extrabold">
            Harap tiba 15 menit sebelum nomor Anda dipanggil
          </h2>
          <p className="mt-1 text-xs text-blue-100">
            Lakukan verifikasi kehadiran di kiosk check-in agar nomor antrean tidak terlewat.
          </p>
        </div>
        <Link to="/reservasi">
          <Button variant="gold" size="md" icon={CalendarCheck} className="shrink-0 font-extrabold">
            Daftar Antrean Baru
          </Button>
        </Link>
      </div>
    </div>
  )
}

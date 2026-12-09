import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  History,
  Printer,
  QrCode,
} from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { patientPortalService } from '../services/patientPortalService'
import { downloadTicketPdf } from '../utils/exportHelpers'
import { formatCurrency, formatDate } from '../utils/formatters'

const CHECKIN_GUIDES = [
  {
    step: '1',
    title: 'Tiba 15 Menit Lebih Awal',
    desc: 'Pastikan Anda tiba di Gedung Pusat Kesehatan MediFlow sebelum sesi konsultasi dimulai.',
  },
  {
    step: '2',
    title: 'Pindai QR Code di Kiosk',
    desc: 'Gunakan kode booking atau QR Code pada tiket untuk validasi kedatangan di loket mandiri.',
  },
  {
    step: '3',
    title: 'Menuju Ruang Tunggu Poli',
    desc: 'Pantau layar monitor ruang tunggu hingga nomor antrean Anda dipanggil oleh perawat poli.',
  },
]

export function PatientTicketPage() {
  const { kode } = useParams()
  const location = useLocation()
  const initialTicket = location.state?.ticket || null

  const [ticket, setTicket] = useState(initialTicket)
  const [loading, setLoading] = useState(!initialTicket)
  const [downloading, setDownloading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [downloadNotice, setDownloadNotice] = useState('')

  useEffect(() => {
    if (initialTicket) return undefined
    let active = true
    patientPortalService
      .getTicketByCode(kode || 'MF-992014')
      .then((data) => {
        if (!active) return
        setTicket(data)
      })
      .catch((err) => {
        if (!active) return
        setError(err.message || 'Gagal memuat detail tiket reservasi.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [kode, initialTicket])

  const handleCopyCode = async () => {
    if (!ticket?.bookingCode) return
    try {
      await navigator.clipboard.writeText(ticket.bookingCode)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleDownloadPdf = async () => {
    if (!ticket) return
    setDownloading(true)
    setError('')
    setDownloadNotice('')
    try {
      await downloadTicketPdf(ticket, formatDate(ticket.date), formatCurrency(ticket.fee))
      const cleanCode = String(ticket.bookingCode || 'tiket').replace(/^#/, '')
      setDownloadNotice(`File tiket-mediflow-${cleanCode}.pdf berhasil diunduh.`)
    } catch (err) {
      setError(err.message || 'Gagal mengunduh file PDF tiket.')
    } finally {
      setDownloading(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full px-6 py-10 lg:px-10 xl:px-12">
        <LoadingState message="Memuat E-Tiket antrean digital..." rows={4} />
      </div>
    )
  }

  if (error && !ticket) {
    return (
      <div className="w-full px-6 py-10 lg:px-10 xl:px-12">
        <ErrorBanner message={error} />
      </div>
    )
  }

  return (
    <div className="w-full space-y-6 px-6 py-8 lg:px-10 xl:px-12">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-emerald-950 sm:text-xl">
              Reservasi Berhasil Dikonfirmasi
            </h1>
            <p className="mt-0.5 text-xs font-medium text-emerald-800">
              Simpan kode booking dan tunjukkan QR Code saat melakukan check-in di klinik.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge status={ticket.status} dot>
            {ticket.status}
          </Badge>
          <Badge status={ticket.queueStatus} dot>
            {ticket.queueStatus}
          </Badge>
        </div>
      </div>

      {error && <ErrorBanner message={error} />}

      {downloadNotice && (
        <div className="no-print flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <span>{downloadNotice}</span>
          <button type="button" onClick={() => setDownloadNotice('')} className="underline">
            Tutup
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md lg:col-span-7">
          <div className="bg-gradient-to-br from-[#103766] to-[#0c2b52] p-6 text-white">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200">
                  Tiket Antrean Digital
                </span>
                <p className="mt-2 text-5xl font-extrabold tracking-tight text-amber-300">
                  {ticket.queueNumber}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-amber-400 px-3 py-1 text-xs font-extrabold text-slate-950">
                    {ticket.priorityLabel || 'Prioritas Terjadwal'}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-center rounded-2xl bg-white p-3 text-slate-900 shadow-sm">
                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-slate-200 bg-[#F4F7FB]">
                  <QrCode className="h-20 w-20 text-[#103766]" />
                </div>
                <span className="mt-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  Scan Loket Kiosk
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-200">
                  Kode Booking
                </p>
                <p className="text-base font-extrabold tracking-wide text-white">
                  {ticket.bookingCode}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/25"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    Tersalin
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Salin Kode
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Nama Pasien
              </p>
              <p className="mt-1 text-sm font-extrabold text-slate-900">{ticket.patientName}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                No. Rekam Medis
              </p>
              <p className="mt-1 text-sm font-extrabold text-[#103766]">{ticket.mrn}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Poliklinik Tujuan
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {ticket.clinicName} ({ticket.room})
              </p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Dokter Pemeriksa
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">{ticket.doctorName}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Tanggal &amp; Sesi Konsultasi
              </p>
              <p className="mt-1 text-sm font-bold text-slate-800">
                {formatDate(ticket.date)} • {ticket.sessionLabel}
              </p>
              <p className="text-xs text-slate-500">{ticket.timeSlot}</p>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Estimasi Biaya
              </p>
              <p className="mt-1 text-base font-extrabold text-[#103766]">
                {formatCurrency(ticket.fee)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs lg:col-span-5">
          <h2 className="text-lg font-extrabold text-[#103766]">Panduan Check-in</h2>
          <p className="mt-1 text-xs text-slate-500">
            Ikuti 3 langkah berikut saat Anda tiba di klinik MediFlow.
          </p>

          <div className="mt-5 space-y-4">
            {CHECKIN_GUIDES.map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-3.5 rounded-xl border border-slate-100 bg-[#F4F7FB] p-4"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#103766] text-xs font-extrabold text-amber-300">
                  {item.step}
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">{item.title}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5">
          <Link to="/dokter">
            <Button variant="secondary" size="sm" icon={ArrowLeft} className="font-bold">
              Kembali ke Direktori Dokter
            </Button>
          </Link>
          <Link to="/profil?tab=riwayat">
            <Button variant="secondary" size="sm" icon={History} className="font-bold">
              Riwayat Reservasi
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={Printer}
            onClick={() => window.print()}
            className="font-bold"
          >
            Cetak Tiket
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={Download}
            loading={downloading}
            onClick={handleDownloadPdf}
            className="font-bold"
          >
            Unduh Tiket (PDF)
          </Button>
        </div>
      </div>
    </div>
  )
}

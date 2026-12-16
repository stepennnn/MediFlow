import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BriefcaseMedical,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  History,
  IdCard,
  Info,
  Ticket,
  UserRound,
} from 'lucide-react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { patientPortalService } from '../services/patientPortalService'
import { downloadTicketPdf } from '../utils/exportHelpers'
import { formatCurrency, formatDate, getInitials } from '../utils/formatters'

const CHECKIN_GUIDES = [
  {
    step: '1',
    title: 'Tiba 15 Menit Lebih Awal',
    desc: 'Pastikan Anda tiba 15 menit sebelum jam praktik dimulai untuk proses verifikasi berkas.',
  },
  {
    step: '2',
    title: 'Tunjukkan Kode Verifikasi di Loket',
    desc: 'Tunjukkan kode verifikasi loket pada tiket digital Anda kepada petugas pendaftaran di lobi utama.',
  },
  {
    step: '3',
    title: 'Menuju Ruang Tunggu Poli',
    desc: 'Pantau layar antrean poliklinik di area ruang tunggu sesuai lokasi ruangan Anda.',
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
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <LoadingState message="Memuat E-Tiket antrean digital..." rows={4} />
      </div>
    )
  }

  if (error && !ticket) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        <ErrorBanner message={error} />
      </div>
    )
  }

  return (
    <div className="w-full bg-[#F4F7FB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#DBEAFE]/75 p-5 sm:flex-row sm:items-center sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#0B2C5A] text-white">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                Konfirmasi Pendaftaran
              </p>
              <h1 className="text-lg font-extrabold text-[#0F3567] sm:text-xl">
                Reservasi Berhasil Dikonfirmasi
              </h1>
              <p className="mt-0.5 text-xs text-slate-600">
                Silakan simpan tiket digital ini dan lakukan check-in mandiri 15 menit sebelum sesi
                konsultasi dimulai.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#0F3567] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#0F3567]" />
              Status Reservasi: {ticket.status}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#1D5FAD] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
              Status Antrean: {ticket.queueStatus}
            </span>
          </div>
        </div>

        {error && <ErrorBanner message={error} />}

        {downloadNotice && (
          <div className="no-print flex items-center justify-between rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-2.5 text-xs font-bold text-[#0F3567]">
            <span>{downloadNotice}</span>
            <button type="button" onClick={() => setDownloadNotice('')} className="underline">
              Tutup
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-md lg:col-span-8">
            <div className="bg-[#0B2C5A] p-6 text-white sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-5">
                <div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-200">
                    <Ticket className="h-3.5 w-3.5" />
                    Tiket Antrean Digital
                  </span>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <p className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                      {ticket.queueNumber}
                    </p>
                    <span className="rounded-full bg-[#FDE68A] px-3 py-1 text-[11px] font-extrabold text-[#0B2C5A]">
                      {ticket.priorityLabel || 'Prioritas Terjadwal'}
                    </span>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                    <span className="text-blue-200">Kode Booking:</span>
                    <button
                      type="button"
                      onClick={handleCopyCode}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/12 px-2.5 py-1 font-bold text-white transition-colors hover:bg-white/20"
                    >
                      <span>{ticket.bookingCode}</span>
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-[#FDE047]" />
                      ) : (
                        <Copy className="h-3.5 w-3.5 text-blue-200" />
                      )}
                    </button>
                    {copied && <span className="text-[11px] text-[#FDE047]">Tersalin</span>}
                  </div>
                </div>

                <div className="flex min-w-36 flex-col items-center justify-center rounded-2xl border border-blue-100 bg-white px-4 py-3.5 text-center text-[#0B2C5A] shadow-sm">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                    Kode Verifikasi Loket
                  </span>
                  <span className="mt-1.5 font-mono text-base font-extrabold tracking-wide text-[#0B2C5A]">
                    {ticket.bookingCode}
                  </span>
                  <span className="mt-1 rounded-full bg-[#EEF3FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D5FAD]">
                    Tunjukkan ke Petugas
                  </span>
                </div>
              </div>
            </div>

            <div className="relative flex items-center px-6 py-2">
              <div className="h-px w-full border-t border-dashed border-slate-200" />
            </div>

            <div className="grid grid-cols-1 gap-3.5 p-6 pt-3 sm:grid-cols-2">
              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Nama Pasien
                </p>
                <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-extrabold text-[#0F3567]">
                  <UserRound className="h-4 w-4 text-[#1D5FAD]" />
                  {ticket.patientName}
                </p>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  No. Rekam Medis
                </p>
                <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-extrabold text-[#0F3567]">
                  <IdCard className="h-4 w-4 text-[#1D5FAD]" />
                  {ticket.mrn}
                </p>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Poliklinik Tujuan
                </p>
                <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-extrabold text-[#0F3567]">
                  <BriefcaseMedical className="h-4 w-4 text-[#1D5FAD]" />
                  {ticket.clinicName}
                </p>
                <p className="mt-0.5 pl-6 text-xs text-slate-500">{ticket.room}</p>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Dokter Pemeriksa
                </p>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#DBEAFE] text-[11px] font-extrabold text-[#0F3567]">
                    {getInitials(ticket.doctorName)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-extrabold text-[#0F3567]">
                      {ticket.doctorName}
                    </p>
                    <p className="text-xs text-slate-500">{ticket.clinicName}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Tanggal &amp; Sesi Konsultasi
                </p>
                <p className="mt-1.5 inline-flex items-center gap-2 text-sm font-extrabold text-[#0F3567]">
                  <Calendar className="h-4 w-4 text-[#1D5FAD]" />
                  {formatDate(ticket.date)}
                </p>
                <p className="mt-0.5 pl-6 text-xs font-bold text-[#1D5FAD]">{ticket.timeSlot}</p>
              </div>

              <div className="rounded-xl bg-[#EEF3FF] p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                  Estimasi Biaya (Simulasi)
                </p>
                <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-base font-extrabold text-[#0F3567]">
                    {formatCurrency(ticket.fee)}
                  </p>
                  <span className="text-[11px] font-bold text-[#1D5FAD]">
                    Simulasi Tarif Layanan
                  </span>
                </div>
                <p className="mt-1 text-[10px] text-slate-500">
                  *Belum termasuk tindakan medis atau resep obat
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-xs lg:col-span-4">
            <h2 className="inline-flex items-center gap-2 text-base font-extrabold text-[#0F3567]">
              <Info className="h-4 w-4 text-[#1D5FAD]" />
              Panduan Check-in
            </h2>

            <div className="mt-5 space-y-4">
              {CHECKIN_GUIDES.map((item) => (
                <div key={item.step} className="flex items-start gap-3">
                  <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EBF2FF] text-xs font-extrabold text-[#1D5FAD]">
                    {item.step}
                  </div>
                  <div>
                    <h3 className="text-xs font-extrabold text-[#0F3567]">{item.title}</h3>
                    <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#EEF3FF]/70 p-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/dokter">
              <Button variant="secondary" size="md" icon={ArrowLeft} className="font-bold">
                Kembali ke Direktori Dokter
              </Button>
            </Link>
            <Link to="/profil?tab=riwayat">
              <Button variant="secondary" size="md" icon={History} className="font-bold">
                Riwayat Reservasi
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="primary"
              size="md"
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
    </div>
  )
}

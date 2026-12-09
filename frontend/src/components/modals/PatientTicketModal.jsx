import { Info, Printer } from 'lucide-react'
import { formatCurrency, formatDate } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function PatientTicketModal({ open, onClose, ticket }) {
  if (!ticket) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Tiket Reservasi"
      subtitle={`Tiket digital kunjungan poliklinik • ${ticket.bookingCode}`}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          <Button
            variant="primary"
            icon={Printer}
            onClick={() => window.print()}
            className="font-bold"
          >
            Cetak Tiket
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-[#F4F7FB] p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Kode Booking
              </p>
              <p className="text-lg font-extrabold text-[#103766]">{ticket.bookingCode}</p>
            </div>
            <Badge status={ticket.status} dot>
              {ticket.status}
            </Badge>
          </div>

          <div className="rounded-xl bg-[#103766] px-5 py-2.5 text-center text-white shadow-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
              Nomor Antrean
            </p>
            <p className="text-xl font-extrabold text-amber-300">{ticket.queueNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Nama Pasien &amp; No. RM
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{ticket.patientName}</p>
            <p className="text-xs font-bold text-[#103766]">No. RM: {ticket.mrn}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Nama Dokter
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{ticket.doctorName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Layanan / Poliklinik
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{ticket.clinicName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tanggal Kunjungan
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{formatDate(ticket.date)}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Jam Praktik
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {ticket.sessionLabel} • {ticket.timeSlot}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Estimasi Biaya
            </p>
            <p className="mt-1 text-sm font-extrabold text-[#103766]">
              {formatCurrency(ticket.fee)}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Status Reservasi
            </p>
            <div className="mt-1.5">
              <Badge status={ticket.status} dot>
                {ticket.status}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Status Antrean
            </p>
            <div className="mt-1.5">
              <Badge status={ticket.queueStatus} dot>
                {ticket.queueStatus}
              </Badge>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 text-xs text-amber-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <p className="leading-relaxed">
            Mohon hadir dan lakukan verifikasi check-in di loket atau kiosk klinik minimal{' '}
            <strong>15 menit sebelum jadwal pelayanan dimulai</strong>.
          </p>
        </div>
      </div>
    </Modal>
  )
}

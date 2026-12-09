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
      subtitle="Informasi lengkap tiket kunjungan poliklinik"
      size="md"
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
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#F2F6FF] p-4">
          <div className="space-y-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Kode Booking
            </p>
            <p className="text-lg font-extrabold text-[#0F3567]">{ticket.bookingCode}</p>
            <div>
              <Badge status={ticket.queueStatus || ticket.status} dot>
                {ticket.queueStatus || ticket.status}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl bg-[#0B2C5A] px-5 py-3 text-center text-white shadow-xs">
            <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
              Nomor Antrean
            </p>
            <p className="mt-0.5 text-xl font-extrabold tracking-tight text-white">
              {ticket.queueNumber}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-4 px-1 sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-medium text-slate-400">Nama Pasien</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{ticket.patientName}</p>
            <p className="text-xs text-slate-500">No. RM: {ticket.mrn}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Nama Dokter</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{ticket.doctorName}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Layanan / Poliklinik</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{ticket.clinicName}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Tanggal Kunjungan</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{formatDate(ticket.date)}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Jam Praktik</p>
            <p className="mt-0.5 text-sm font-bold text-[#0F3567]">
              {ticket.timeSlot || ticket.sessionLabel}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Status Reservasi</p>
            <p className="mt-0.5 text-sm font-bold text-[#1D5FAD]">{ticket.status}</p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Status Antrean</p>
            <p className="mt-0.5 text-sm font-bold text-amber-700">
              {ticket.queueStatus || 'Menunggu Dipanggil'}
            </p>
          </div>

          <div>
            <p className="text-[11px] font-medium text-slate-400">Estimasi Biaya (Simulasi)</p>
            <p className="mt-0.5 text-sm font-extrabold text-[#0F3567]">
              {formatCurrency(ticket.fee)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-[#DCE8FF] bg-[#F2F6FF] p-3.5 text-xs text-slate-600">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#1D5FAD]" />
          <p className="leading-relaxed">
            Harap tiba 15 menit sebelum jam praktik dimulai untuk proses verifikasi di meja
            resepsionis.
          </p>
        </div>
      </div>
    </Modal>
  )
}

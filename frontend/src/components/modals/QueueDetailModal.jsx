import { Megaphone, SkipForward } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function QueueDetailModal({
  open,
  onClose,
  item,
  onUpdateStatus,
  updating = false,
}) {
  if (!item) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Antrean Pasien"
      subtitle={`Kode Reservasi: ${item.bookingCode} • Check-in ${item.registeredAt} WIB`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={updating}>
            Tutup
          </Button>
          <Button
            variant="secondary"
            icon={SkipForward}
            loading={updating}
            onClick={() => onUpdateStatus(item.id, 'Dilewati')}
          >
            Lewati Antrean
          </Button>
          <Button
            variant="primary"
            icon={Megaphone}
            loading={updating}
            onClick={() => onUpdateStatus(item.id, 'Sedang Dipanggil')}
          >
            Panggil Sekarang
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex h-14 min-w-24 items-center justify-center rounded-xl bg-[#103766] px-4 text-lg font-extrabold text-amber-300 shadow-xs">
            {item.queueNumber}
          </div>
          <Badge status={item.status} dot>
            {item.status}
          </Badge>
          <Badge variant={item.priority === 'Reguler' ? 'slate' : 'gold'}>{item.priority}</Badge>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Nama Pasien
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{item.patientName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              No. Rekam Medis
            </p>
            <p className="mt-1 text-sm font-bold text-[#103766]">{item.mrn}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Dokter DPJP
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{item.doctorName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Poliklinik
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{item.clinicName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Loket / Ruangan
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{item.room}</p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Estimasi Giliran
            </p>
            <p className="mt-1 text-sm font-semibold text-amber-700">
              {item.estimatedTurn || 'Menunggu giliran'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-3.5">
          <p className="text-xs font-semibold text-slate-700">Keluhan & Catatan Vital</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.complaint || '-'}</p>
          {item.vitalNotes && (
            <p className="mt-1.5 text-xs font-medium text-slate-500">Vital: {item.vitalNotes}</p>
          )}
        </div>
      </div>
    </Modal>
  )
}

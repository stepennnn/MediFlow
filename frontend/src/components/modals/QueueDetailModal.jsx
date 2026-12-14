import { Clock3, SkipForward, Volume2 } from 'lucide-react'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function QueueDetailModal({
  open,
  onClose,
  item,
  onUpdateStatus,
  updating = false,
  canOperate = true,
}) {
  if (!item) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Antrean Pasien"
      subtitle="Informasi lengkap tiket antrean dan kontrol pemanggilan"
      size="md"
      footer={
        <>
          <Button variant="softBlue" onClick={onClose} disabled={updating}>
            Tutup
          </Button>
          {canOperate && (
            <>
              <Button
                variant="softYellow"
                icon={SkipForward}
                loading={updating}
                onClick={() => onUpdateStatus(item.id, 'Dilewati')}
              >
                Lewati Antrean
              </Button>
              <Button
                variant="primary"
                icon={Volume2}
                loading={updating}
                onClick={() => onUpdateStatus(item.id, 'Sedang Dipanggil')}
              >
                Panggil Sekarang
              </Button>
            </>
          )}
        </>
      }
    >
      <div className="space-y-4">
        {!canOperate && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-800">
            Reservasi ini dijadwalkan untuk tanggal mendatang. Aksi pemanggilan dan pemeriksaan
            hanya tersedia pada tanggal kunjungan.
          </div>
        )}
        <div className="flex flex-wrap items-center gap-4 rounded-2xl bg-[#F2F6FF] p-4">
          <div className="flex min-w-24 flex-col items-center justify-center rounded-xl bg-[#0F3567] px-4 py-2.5 text-center text-white shadow-xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
              Antrean
            </span>
            <span className="text-xl font-extrabold tracking-tight">{item.queueNumber}</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                status={item.status}
                variant={item.status === 'Menunggu' ? 'softBlue' : undefined}
              >
                {item.status}
              </Badge>
              {item.priority && item.priority !== 'Reguler' && (
                <Badge variant="gold">{item.priority}</Badge>
              )}
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-600">
              <Clock3 className="h-3.5 w-3.5 text-slate-400" />
              Check-in: {item.registeredAt} WIB • {item.bookingCode}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Nama Pasien
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F3567]">{item.patientName}</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              No. Rekam Medis
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F3567]">{item.mrn}</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Dokter DPJP
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F3567]">{item.doctorName}</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Poliklinik
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F3567]">{item.clinicName}</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Loket / Ruang
            </p>
            <p className="mt-1 text-sm font-bold text-[#0F3567]">{item.room}</p>
          </div>

          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Estimasi Giliran
            </p>
            <p className="mt-1 text-sm font-bold text-[#1D5FAD]">
              {item.estimatedTurn || 'Berikutnya'}
            </p>
          </div>
        </div>

        {(item.complaint || item.vitalNotes) && (
          <div className="rounded-xl bg-[#F8FAFD] p-3.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Keluhan &amp; Catatan Vital
            </p>
            <p className="mt-1 text-xs leading-relaxed text-slate-700">{item.complaint || '-'}</p>
            {item.vitalNotes && (
              <p className="mt-1 text-xs font-medium text-slate-500">Vital: {item.vitalNotes}</p>
            )}
          </div>
        )}
      </div>
    </Modal>
  )
}

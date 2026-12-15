import { Calendar, FileBadge, Phone, Stethoscope } from 'lucide-react'
import { getInitials } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function DoctorDetailModal({ open, onClose, doctor, onEdit }) {
  if (!doctor) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Detail Data Dokter"
      subtitle={`ID Dokter: ${doctor.id}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          <Button
            onClick={() => {
              onClose()
              onEdit(doctor)
            }}
          >
            Edit Data Dokter
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          {doctor.photoUrl ? (
            <img
              src={doctor.photoUrl}
              alt={doctor.name}
              className="h-16 w-16 rounded-2xl object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#103766] text-lg font-bold text-white">
              {getInitials(doctor.name)}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold text-slate-900">{doctor.name}</h3>
              <Badge status={doctor.status} dot>
                {doctor.status}
              </Badge>
            </div>
            <p className="text-xs font-medium text-blue-700">{doctor.specialty}</p>
            <p className="mt-0.5 text-xs text-slate-500">{doctor.clinicName}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <FileBadge className="h-3.5 w-3.5" />
              Nomor SIP
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{doctor.sipNumber}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Phone className="h-3.5 w-3.5" />
              Kontak Internal
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{doctor.phone || '-'}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5 sm:col-span-2">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              Jadwal Praktik Rutin
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {doctor.practiceDays?.join(', ') || '-'}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
              <Stethoscope className="h-3.5 w-3.5" />
              Pukul {doctor.practiceHours} WIB
            </p>
          </div>
        </div>
      </div>
    </Modal>
  )
}

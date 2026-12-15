import { formatCurrency } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

export function ServiceDetailModal({ open, onClose, service, onEdit }) {
  if (!service) return null

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Detail ${service.name}`}
      subtitle={`Kode Poli: ${service.code} • ${service.room}`}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Tutup
          </Button>
          <Button
            onClick={() => {
              onClose()
              onEdit(service)
            }}
          >
            Edit Layanan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <span className="inline-flex rounded-lg bg-[#103766] px-2.5 py-1 text-xs font-bold text-white">
              {service.code}
            </span>
            <h3 className="mt-2 text-base font-bold text-slate-900">{service.name}</h3>
          </div>
          <Badge status={service.status} dot>
            {service.status}
          </Badge>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Estimasi Biaya</p>
            <p className="mt-1 text-base font-bold text-[#103766]">{formatCurrency(service.fee)}</p>
          </div>
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Kuota Harian</p>
            <p className="mt-1 text-base font-bold text-slate-900">{service.dailyQuota} Pasien</p>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 p-4">
          <p className="text-xs font-semibold text-slate-700">Deskripsi Layanan</p>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{service.description || '-'}</p>
        </div>
      </div>
    </Modal>
  )
}

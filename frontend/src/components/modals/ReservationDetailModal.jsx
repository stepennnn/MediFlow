import { useState } from 'react'
import { XCircle } from 'lucide-react'
import { formatDate } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

const STATUS_OPTIONS = ['Menunggu', 'Terkonfirmasi', 'Check-In', 'Selesai', 'Dibatalkan']

function ReservationDetailModalContent({ onClose, reservation, onSaveStatus, saving }) {
  const [status, setStatus] = useState(() => reservation.status)
  const [staffNote, setStaffNote] = useState(() => reservation.staffNote || '')
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (status === 'Dibatalkan' && !staffNote.trim()) {
      setError('Mohon isi catatan atau alasan pembatalan reservasi.')
      return
    }
    onSaveStatus(reservation.id, { status, staffNote })
  }

  const handleQuickCancel = () => {
    const cancelNote = staffNote.trim() || 'Dibatalkan oleh petugas loket atas permintaan pasien.'
    setStatus('Dibatalkan')
    setStaffNote(cancelNote)
    onSaveStatus(reservation.id, { status: 'Dibatalkan', staffNote: cancelNote })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Detail & Status Reservasi"
      subtitle={`Dibuat pada ${reservation.createdAt}`}
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Tutup
          </Button>
          {reservation.status !== 'Dibatalkan' && reservation.status !== 'Selesai' && (
            <Button
              variant="danger"
              icon={XCircle}
              disabled={saving}
              onClick={handleQuickCancel}
            >
              Batalkan Reservasi
            </Button>
          )}
          <Button type="submit" form="reservation-status-form" loading={saving}>
            Simpan Perubahan
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Kode Booking
              </p>
              <p className="text-lg font-extrabold text-[#103766]">{reservation.bookingCode}</p>
            </div>
            <Badge status={reservation.status} dot>
              {reservation.status}
            </Badge>
          </div>

          <div className="rounded-xl border border-[#103766]/20 bg-white px-4 py-2 text-center shadow-2xs">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              No. Antrean
            </p>
            <p className="text-base font-extrabold text-[#103766]">
              {reservation.queueNumber || '-'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Nama Pasien
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{reservation.patientName}</p>
            <p className="text-xs text-slate-500">
              {reservation.mrn} • {reservation.phone}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Dokter DPJP
            </p>
            <p className="mt-1 text-sm font-bold text-slate-900">{reservation.doctorName}</p>
            <p className="text-xs text-slate-500">{reservation.paymentType}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Layanan / Poliklinik
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">{reservation.clinicName}</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Tanggal & Sesi
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-800">
              {formatDate(reservation.date)} • {reservation.sessionName || 'Sesi Pagi'}
            </p>
            <p className="text-xs text-slate-500">{reservation.timeSlot} WIB</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Status Reservasi
            </p>
            <div className="mt-1.5">
              <Badge status={reservation.status} dot>
                {reservation.status}
              </Badge>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Status Antrean
            </p>
            <div className="mt-1.5">
              <Badge status={reservation.queueStatus || 'Menunggu'} dot>
                {reservation.queueStatus || 'Menunggu'}
              </Badge>
            </div>
          </div>
        </div>

        <form
          id="reservation-status-form"
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
        >
          <div>
            <label
              htmlFor="res-status-select"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Ubah Status Reservasi
            </label>
            <select
              id="res-status-select"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value)
                setError('')
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#103766] focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="res-staff-note"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Catatan Petugas / Alasan Pembatalan
            </label>
            <textarea
              id="res-staff-note"
              rows={2}
              value={staffNote}
              onChange={(e) => {
                setStaffNote(e.target.value)
                setError('')
              }}
              placeholder="Tambahkan catatan verifikasi loket atau alasan pembatalan..."
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#103766] focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
            />
            {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
          </div>
        </form>
      </div>
    </Modal>
  )
}

export function ReservationDetailModal({ open, onClose, reservation, onSaveStatus, saving = false }) {
  if (!open || !reservation) return null
  return (
    <ReservationDetailModalContent
      key={reservation.id}
      onClose={onClose}
      reservation={reservation}
      onSaveStatus={onSaveStatus}
      saving={saving}
    />
  )
}

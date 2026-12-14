import { useState } from 'react'
import { USE_MOCK } from '../../services/apiClient'
import { formatDate } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

const STATUS_OPTIONS = ['Menunggu', 'Terkonfirmasi', 'Check-In', 'Selesai', 'Dibatalkan']
const FUTURE_RESTRICTED_STATUSES = new Set(['Check-In', 'Selesai'])

function getLocalTodayIso() {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function formatTimeSlotLabel(timeSlot) {
  const value = String(timeSlot || '').trim()
  if (!value || value === '-') return '-'
  return /wib$/i.test(value) ? value : `${value} WIB`
}

function ReservationDetailModalContent({ onClose, reservation, onSaveStatus, saving }) {
  const [status, setStatus] = useState(() => reservation.status)
  const [staffNote, setStaffNote] = useState(() => reservation.staffNote || '')
  const [error, setError] = useState('')

  const isFutureVisit =
    !USE_MOCK && Boolean(reservation.date) && String(reservation.date).slice(0, 10) > getLocalTodayIso()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (isFutureVisit && FUTURE_RESTRICTED_STATUSES.has(status)) {
      setError('Status Check-In dan Selesai hanya dapat dipilih pada tanggal kunjungan.')
      return
    }
    if (USE_MOCK && status === 'Dibatalkan' && !staffNote.trim()) {
      setError('Mohon isi catatan atau alasan pembatalan reservasi.')
      return
    }
    onSaveStatus(reservation.id, { status, staffNote })
  }

  const handleQuickCancel = () => {
    const cancelNote = staffNote.trim() || 'Dibatalkan oleh petugas loket atas permintaan pasien.'
    setStatus('Dibatalkan')
    if (USE_MOCK) {
      setStaffNote(cancelNote)
    }
    onSaveStatus(reservation.id, { status: 'Dibatalkan', staffNote: USE_MOCK ? cancelNote : staffNote })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Detail & Status Reservasi"
      subtitle="Informasi lengkap reservasi pasien dan pembaruan status check-in"
      size="lg"
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button variant="softBlue" onClick={onClose} disabled={saving}>
            Tutup
          </Button>
          {reservation.status !== 'Dibatalkan' && reservation.status !== 'Selesai' && (
            <Button variant="softRose" disabled={saving} onClick={handleQuickCancel}>
              Batalkan Reservasi
            </Button>
          )}
          <Button type="submit" form="reservation-status-form" loading={saving}>
            Simpan Perubahan
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F2F6FF] p-4">
          <div className="space-y-1">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Kode Booking
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="text-lg font-extrabold text-[#0F3567]">{reservation.bookingCode}</p>
              <Badge status={reservation.status}>{reservation.status}</Badge>
            </div>
          </div>

          <div className="rounded-xl bg-[#0F3567] px-4 py-2 text-center text-white shadow-xs">
            <p className="text-[10px] font-semibold text-blue-200">No. Antrean</p>
            <p className="text-base font-extrabold tracking-tight">
              {reservation.queueNumber || '-'}
            </p>
          </div>
        </div>

        <form
          id="reservation-status-form"
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl bg-[#F4F7FC] p-5"
        >
          <div className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-medium text-slate-500">Nama Pasien</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{reservation.patientName}</p>
              <p className="text-xs text-slate-500">
                No. RM: {reservation.mrn} • {reservation.phone}
              </p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500">Dokter DPJP</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{reservation.doctorName}</p>
              <p className="text-xs text-slate-500">{reservation.paymentType}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500">Layanan / Poliklinik</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F3567]">{reservation.clinicName}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500">Tanggal &amp; Sesi</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F3567]">
                {formatDate(reservation.date)} • {reservation.sessionName || 'Sesi Pagi'} (
                {formatTimeSlotLabel(reservation.timeSlot)})
              </p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500">Status Reservasi</p>
              <p className="mt-0.5 text-sm font-bold text-[#1D5FAD]">{reservation.status}</p>
            </div>

            <div>
              <p className="text-[11px] font-medium text-slate-500">Status Antrean</p>
              <p className="mt-0.5 text-sm font-bold text-[#0F3567]">
                {reservation.queueStatus || 'Menunggu Dipanggil'}
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-200/70 pt-4">
            <div>
              <label
                htmlFor="res-status-select"
                className="mb-1.5 block text-xs font-bold text-slate-600"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
              >
                {STATUS_OPTIONS.map((option) => {
                  const isDisabled = isFutureVisit && FUTURE_RESTRICTED_STATUSES.has(option)
                  return (
                    <option key={option} value={option} disabled={isDisabled}>
                      {isDisabled ? `${option} (Belum masuk tanggal kunjungan)` : option}
                    </option>
                  )
                })}
              </select>
              {isFutureVisit && (
                <p className="mt-1.5 text-[11px] font-medium text-amber-700">
                  Reservasi ini untuk tanggal mendatang. Status Check-In dan Selesai belum tersedia;
                  pembatalan tetap diperbolehkan.
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="res-staff-note"
                className="mb-1.5 block text-xs font-bold text-slate-600"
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
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
              />
              {!USE_MOCK && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Opsional — catatan petugas belum tersimpan melalui API.
                </p>
              )}
              {error && <p className="mt-1 text-xs font-medium text-rose-600">{error}</p>}
            </div>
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

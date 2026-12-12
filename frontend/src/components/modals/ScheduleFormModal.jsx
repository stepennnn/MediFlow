import { useState } from 'react'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

const SESSION_OPTIONS = ['Sesi Pagi', 'Sesi Siang', 'Sesi Sore']

function ScheduleFormModalContent({ onClose, schedule, doctors, services, onSubmit, saving }) {
  const defaultDoc = doctors[0]
  const [form, setForm] = useState(() => ({
    doctorId: schedule?.doctorId || defaultDoc?.id || '',
    serviceId: schedule?.serviceId || defaultDoc?.serviceId || services[0]?.id || '',
    date: schedule?.date || '2026-12-06',
    sessionName: schedule?.sessionName || 'Sesi Pagi',
    startTime: schedule?.startTime || '08:00',
    endTime: schedule?.endTime || '14:00',
    room: schedule?.room || services[0]?.room || 'Ruang 101',
    quota: String(schedule?.quota ?? 20),
    filled: String(schedule?.filled ?? 0),
    status: schedule?.status || 'Tersedia',
  }))
  const [error, setError] = useState('')

  const handleDoctorChange = (doctorId) => {
    const selectedDoc = doctors.find((item) => item.id === doctorId)
    const matchedService = services.find((item) => item.id === selectedDoc?.serviceId)
    setForm((prev) => ({
      ...prev,
      doctorId,
      serviceId: selectedDoc?.serviceId || prev.serviceId,
      room: matchedService?.room || prev.room,
    }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.doctorId || !form.serviceId || !form.date || !form.startTime || !form.endTime) {
      setError('Mohon lengkapi dokter DPJP, poliklinik, tanggal, dan jam praktik.')
      return
    }
    if (Number(form.quota) < Number(form.filled)) {
      setError('Kuota maksimal tidak boleh lebih kecil dari jumlah pasien yang sudah terisi.')
      return
    }
    onSubmit({
      ...form,
      quota: Number(form.quota),
      filled: Number(form.filled),
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={schedule ? 'Edit Jadwal Praktik Dokter' : 'Tambah Jadwal Praktik Baru'}
      subtitle="Atur sesi praktik dokter, poliklinik, dan kuota pasien harian"
      size="md"
      footer={
        <>
          <Button variant="softBlue" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form="schedule-form" loading={saving}>
            Simpan Jadwal
          </Button>
        </>
      }
    >
      <form id="schedule-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Dokter DPJP</label>
          <select
            value={form.doctorId}
            onChange={(e) => handleDoctorChange(e.target.value)}
            className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
          >
            {doctors.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.name} — {doc.specialty}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Layanan / Poliklinik
            </label>
            <select
              value={form.serviceId}
              onChange={(e) => setForm((prev) => ({ ...prev, serviceId: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            >
              {services.map((srv) => (
                <option key={srv.id} value={srv.id}>
                  {srv.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Tanggal Praktik</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm((prev) => ({ ...prev, date: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
            Sesi &amp; Jam Praktik
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              aria-label="Sesi Praktik"
              value={form.sessionName}
              onChange={(e) => setForm((prev) => ({ ...prev, sessionName: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            >
              {SESSION_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>

            <input
              type="time"
              aria-label="Jam Mulai"
              value={form.startTime}
              onChange={(e) => setForm((prev) => ({ ...prev, startTime: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />

            <input
              type="time"
              aria-label="Jam Selesai"
              value={form.endTime}
              onChange={(e) => setForm((prev) => ({ ...prev, endTime: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Kuota Maksimal Pasien
            </label>
            <input
              type="number"
              min="1"
              value={form.quota}
              onChange={(e) => setForm((prev) => ({ ...prev, quota: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Status Jadwal</label>
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Hampir Penuh">Hampir Penuh</option>
              <option value="Penuh">Penuh</option>
              <option value="Selesai">Selesai</option>
              <option value="Libur">Libur</option>
              <option value="Tutup">Tutup</option>
            </select>
          </div>
        </div>
      </form>
    </Modal>
  )
}

export function ScheduleFormModal({
  open,
  onClose,
  schedule,
  doctors,
  services,
  onSubmit,
  saving = false,
}) {
  if (!open) return null
  return (
    <ScheduleFormModalContent
      key={schedule?.id || 'new-schedule'}
      onClose={onClose}
      schedule={schedule}
      doctors={doctors}
      services={services}
      onSubmit={onSubmit}
      saving={saving}
    />
  )
}

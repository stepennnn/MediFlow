import { useState } from 'react'
import { UploadCloud } from 'lucide-react'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu']
const STATUS_OPTIONS = ['Aktif', 'Cuti', 'Nonaktif']

function parseHours(hoursStr) {
  const parts = String(hoursStr || '08:30 - 11:30')
    .replaceAll('WIB', '')
    .split('-')
    .map((part) => part.trim())
  return {
    start: parts[0] || '08:30',
    end: parts[1] || '11:30',
  }
}

function DoctorFormModalContent({ onClose, doctor, services, onSubmit, saving }) {
  const initialHours = parseHours(doctor?.practiceHours)
  const [form, setForm] = useState(() => ({
    name: doctor?.name || '',
    specialty: doctor?.specialty || '',
    serviceId: doctor?.serviceId || (services[0]?.id ?? ''),
    sipNumber: doctor?.sipNumber && doctor.sipNumber !== '-' ? doctor.sipNumber : '',
    status: doctor?.status || 'Aktif',
    practiceDays: doctor?.practiceDays?.length ? doctor.practiceDays : ['Senin', 'Rabu', 'Jumat'],
    startHour: initialHours.start,
    endHour: initialHours.end,
    phone: doctor?.phone || '',
    photoUrl: doctor?.photoUrl || '',
    description: doctor?.description || '',
    room: doctor?.room && doctor.room !== '-' ? doctor.room : '',
  }))
  const [error, setError] = useState('')

  const handleDayToggle = (day) => {
    setForm((prev) => ({
      ...prev,
      practiceDays: prev.practiceDays.includes(day)
        ? prev.practiceDays.filter((item) => item !== day)
        : [...prev.practiceDays, day],
    }))
  }

  const readFileAsDataUrl = (file) => {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setForm((prev) => ({ ...prev, photoUrl: reader.result }))
      }
    }
    reader.readAsDataURL(file)
  }

  const handlePhotoUpload = (event) => {
    readFileAsDataUrl(event.target.files?.[0])
  }

  const handleDrop = (event) => {
    event.preventDefault()
    readFileAsDataUrl(event.dataTransfer.files?.[0])
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.specialty.trim() || !form.sipNumber.trim() || !form.serviceId) {
      setError('Mohon lengkapi nama dokter, spesialisasi, poliklinik, dan nomor SIP.')
      return
    }
    if (form.practiceDays.length === 0) {
      setError('Pilih minimal satu hari praktik.')
      return
    }
    onSubmit({
      name: form.name,
      specialty: form.specialty,
      serviceId: form.serviceId,
      sipNumber: form.sipNumber,
      status: form.status,
      practiceDays: form.practiceDays,
      practiceHours: `${form.startHour.trim()} - ${form.endHour.trim()}`,
      phone: form.phone,
      photoUrl: form.photoUrl,
      description: form.description,
      room: form.room,
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={doctor ? 'Edit Data Dokter' : 'Tambah Dokter Baru'}
      subtitle="Lengkapi data tenaga medis dan jadwal praktik poliklinik"
      size="lg"
      footer={
        <>
          <Button variant="softBlue" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form="doctor-form" loading={saving}>
            Simpan Dokter
          </Button>
        </>
      }
    >
      <form id="doctor-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Nama Lengkap &amp; Gelar
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="dr. Rizky Pratama, Sp.PD"
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Spesialisasi / Poliklinik
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.specialty}
                onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                placeholder="Spesialis"
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
              <select
                value={form.serviceId}
                onChange={(e) => setForm((prev) => ({ ...prev, serviceId: e.target.value }))}
                aria-label="Poliklinik"
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-2.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              >
                {services.map((srv) => (
                  <option key={srv.id} value={srv.id}>
                    {srv.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Nomor SIP</label>
            <input
              type="text"
              value={form.sipNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, sipNumber: e.target.value }))}
              placeholder="SIP/3174/2025/0012"
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Status Praktik</label>
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
            >
              {STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Hari Praktik</label>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const selected = form.practiceDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                      selected
                        ? 'bg-[#0F3567] text-white'
                        : 'bg-[#F1F5FA] text-slate-600 hover:bg-[#E2E8F0]'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Jam Praktik</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={form.startHour}
                onChange={(e) => setForm((prev) => ({ ...prev, startHour: e.target.value }))}
                placeholder="08:30"
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3 py-2.5 text-center text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
              <span className="text-xs font-bold text-slate-400">-</span>
              <input
                type="text"
                value={form.endHour}
                onChange={(e) => setForm((prev) => ({ ...prev, endHour: e.target.value }))}
                placeholder="11:30"
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3 py-2.5 text-center text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Unggah Foto Profil</label>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-[#F4F7FC] px-4 py-5 text-center transition-colors hover:border-[#0F3567]/50 hover:bg-[#EEF3FF]/60"
          >
            {form.photoUrl ? (
              <div className="flex items-center gap-4">
                <img
                  src={form.photoUrl}
                  alt={form.name || 'Foto Dokter'}
                  className="h-14 w-14 rounded-full object-cover ring-2 ring-[#0F3567]/20"
                />
                <div className="text-left">
                  <p className="text-xs font-bold text-[#0F3567]">Foto profil siap disimpan</p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      setForm((prev) => ({ ...prev, photoUrl: '' }))
                    }}
                    className="mt-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    Hapus foto
                  </button>
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
                <UploadCloud className="h-5 w-5 text-[#0F3567]" />
                <span>Pilih foto atau seret ke sini</span>
              </div>
            )}
            <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
          </label>
        </div>
      </form>
    </Modal>
  )
}

export function DoctorFormModal({ open, onClose, doctor, services, onSubmit, saving = false }) {
  if (!open) return null
  return (
    <DoctorFormModalContent
      key={doctor?.id || 'new-doctor'}
      onClose={onClose}
      doctor={doctor}
      services={services}
      onSubmit={onSubmit}
      saving={saving}
    />
  )
}

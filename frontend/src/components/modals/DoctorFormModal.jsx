import { useState } from 'react'
import { UploadCloud, User } from 'lucide-react'
import { getInitials } from '../../utils/formatters'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

const DAYS_OF_WEEK = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']
const STATUS_OPTIONS = ['Aktif', 'Cuti', 'Nonaktif']

function DoctorFormModalContent({ onClose, doctor, services, onSubmit, saving }) {
  const [form, setForm] = useState(() => ({
    name: doctor?.name || '',
    specialty: doctor?.specialty || '',
    serviceId: doctor?.serviceId || (services[0]?.id ?? ''),
    sipNumber: doctor?.sipNumber || '',
    status: doctor?.status || 'Aktif',
    practiceDays: doctor?.practiceDays || ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'],
    practiceHours: doctor?.practiceHours || '08:00 - 14:00',
    phone: doctor?.phone || '',
    photoUrl: doctor?.photoUrl || '',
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
    onSubmit(form)
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={doctor ? 'Edit Data Dokter' : 'Tambah Dokter Baru'}
      subtitle="Lengkapi kredensial SIP, penempatan poliklinik, dan jadwal praktik"
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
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
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Lengkap & Gelar
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="cth: dr. Hendra Wijaya, M.Kes"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Spesialisasi / Poliklinik
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={form.specialty}
                onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
                placeholder="Spesialis"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
              <select
                value={form.serviceId}
                onChange={(e) => setForm((prev) => ({ ...prev, serviceId: e.target.value }))}
                aria-label="Poliklinik"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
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
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nomor SIP
            </label>
            <input
              type="text"
              value={form.sipNumber}
              onChange={(e) => setForm((prev) => ({ ...prev, sipNumber: e.target.value }))}
              placeholder="446/SIP-DOK/..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Status Praktik
            </label>
            <select
              value={form.status}
              onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            >
              {STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Hari Praktik
            </label>
            <div className="flex flex-wrap gap-1.5">
              {DAYS_OF_WEEK.map((day) => {
                const selected = form.practiceDays.includes(day)
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      selected
                        ? 'border-[#103766] bg-[#103766] text-white'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Jam Praktik
            </label>
            <input
              type="text"
              value={form.practiceHours}
              onChange={(e) => setForm((prev) => ({ ...prev, practiceHours: e.target.value }))}
              placeholder="08:00 - 14:00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Unggah Foto Profil
          </label>
          <label
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-4 py-5 text-center transition-colors hover:border-[#103766]/50 hover:bg-slate-50"
          >
            {form.photoUrl ? (
              <div className="flex items-center gap-4">
                <img
                  src={form.photoUrl}
                  alt={form.name || 'Foto Dokter'}
                  className="h-14 w-14 rounded-xl object-cover ring-2 ring-[#103766]/20"
                />
                <div className="text-left">
                  <p className="text-xs font-semibold text-[#103766]">Foto profil siap disimpan</p>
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
              <>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#103766]/10 text-[#103766]">
                  {form.name ? (
                    <span className="text-xs font-bold">{getInitials(form.name)}</span>
                  ) : (
                    <UploadCloud className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-700">
                    Klik untuk memilih atau seret foto ke area ini
                  </p>
                  <p className="mt-0.5 flex items-center justify-center gap-1 text-[11px] text-slate-500">
                    <User className="h-3 w-3" />
                    JPG, PNG, atau WEBP maksimal 2 MB
                  </p>
                </div>
              </>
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

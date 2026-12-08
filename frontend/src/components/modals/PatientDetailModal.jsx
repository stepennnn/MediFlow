import { useState } from 'react'
import { Edit3 } from 'lucide-react'
import { calculateAge, formatDate, getInitials } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

function PatientDetailModalContent({ onClose, patient, onSave, saving }) {
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(() => ({
    name: patient.name || '',
    phone: patient.phone || '',
    email: patient.email || '',
    address: patient.address || '',
    insurance: patient.insurance || '',
    patientCategory: patient.patientCategory || 'Pasien Umum',
    status: patient.status || 'Aktif',
    allergies: patient.allergies || '',
  }))

  const handleSubmit = (event) => {
    event.preventDefault()
    onSave(patient.id, form)
    setEditing(false)
  }

  const latestVisit = patient.visitHistory?.[0] || null

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit Data Pasien' : 'Detail Data Pasien'}
      subtitle={`No. RM: ${patient.mrn} • NIK: ${patient.nik}`}
      size="lg"
      footer={
        editing ? (
          <>
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" form="patient-edit-form" loading={saving}>
              Simpan Perubahan
            </Button>
          </>
        ) : (
          <>
            <Button variant="secondary" onClick={onClose}>
              Tutup
            </Button>
            <Button icon={Edit3} onClick={() => setEditing(true)}>
              Edit Data Pasien
            </Button>
          </>
        )
      }
    >
      {editing ? (
        <form id="patient-edit-form" onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Nama Lengkap</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Nomor Telepon</label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Kategori Pasien</label>
              <select
                value={form.patientCategory}
                onChange={(e) => setForm((prev) => ({ ...prev, patientCategory: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              >
                <option value="Pasien BPJS">Pasien BPJS</option>
                <option value="Pasien Umum">Pasien Umum</option>
                <option value="Asuransi Rekanan">Asuransi Rekanan</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Status Pasien</label>
              <select
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Riwayat Alergi</label>
              <input
                type="text"
                value={form.allergies}
                onChange={(e) => setForm((prev) => ({ ...prev, allergies: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">Alamat Domisili</label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#103766] text-base font-bold text-white">
                {getInitials(patient.name)}
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">{patient.name}</h3>
                <p className="text-xs text-slate-600">
                  {patient.mrn} • {calculateAge(patient.birthDate)} • Gol. Darah {patient.bloodType}
                </p>
              </div>
            </div>
            <Badge status={patient.status} dot>
              {patient.status}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Jenis Kelamin
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{patient.gender}</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Tanggal Registrasi
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                {formatDate(patient.registrationDate || patient.birthDate)}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Nomor Telepon
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">{patient.phone}</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Email
              </p>
              <p className="mt-1 truncate text-sm font-semibold text-slate-800">{patient.email}</p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Kategori Pasien
              </p>
              <p className="mt-1 text-sm font-semibold text-[#103766]">
                {patient.patientCategory || patient.insurance}
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 p-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Total Kunjungan
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">{patient.totalVisits} Kunjungan</p>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#103766]">
                Kunjungan Terakhir
              </h4>
              <span className="text-xs font-medium text-slate-500">
                {formatDate(latestVisit?.date || patient.lastVisit)}
              </span>
            </div>

            {latestVisit ? (
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {latestVisit.clinic} • {latestVisit.doctor}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Catatan Diagnosis: {latestVisit.diagnosis}
                  </p>
                </div>
                <Badge status={latestVisit.status} dot>
                  {latestVisit.status}
                </Badge>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500">Belum ada riwayat kunjungan tercatat.</p>
            )}
          </div>
        </div>
      )}
    </Modal>
  )
}

export function PatientDetailModal({ open, onClose, patient, onSave, saving = false }) {
  if (!open || !patient) return null
  return (
    <PatientDetailModalContent
      key={patient.id}
      onClose={onClose}
      patient={patient}
      onSave={onSave}
      saving={saving}
    />
  )
}

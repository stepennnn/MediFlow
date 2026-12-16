import { useState } from 'react'
import { USE_MOCK } from '../../services/apiClient'
import { formatDate, getInitials } from '../../utils/formatters'
import { Badge } from '../common/Badge'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

function buildPatientForm(patient) {
  return {
    name: patient.name || '',
    phone: patient.phone && patient.phone !== '-' ? patient.phone : '',
    email: patient.email && patient.email !== '-' ? patient.email : '',
    address: patient.address || '',
    insurance: patient.insurance || '',
    patientCategory: patient.patientCategory || (USE_MOCK ? 'Pasien Umum' : '-'),
    status: patient.status || 'Aktif',
    allergies: patient.allergies || '',
  }
}

function PatientDetailModalContent({ onClose, patient, onSave, saving }) {
  const [editing, setEditing] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [form, setForm] = useState(() => buildPatientForm(patient))

  const handleStartEdit = (event) => {
    event.preventDefault()
    setSubmitError('')
    setForm(buildPatientForm(patient))
    setEditing(true)
  }

  const handleCancelEdit = () => {
    setSubmitError('')
    setForm(buildPatientForm(patient))
    setEditing(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSubmitError('')
    try {
      await onSave(patient.id, form)
      setEditing(false)
    } catch (err) {
      setSubmitError(err?.message || 'Gagal memperbarui data pasien.')
    }
  }

  const latestVisit = patient.visitHistory?.[0] || null

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit Data Pasien' : 'Detail Data Pasien'}
      subtitle="Informasi lengkap profil dan rekam medis pasien"
      size="md"
      footer={
        editing ? (
          <>
            <Button
              key="btn-cancel-edit"
              type="button"
              variant="softBlue"
              onClick={handleCancelEdit}
              disabled={saving}
            >
              Batal
            </Button>
            <Button
              key="btn-save-edit"
              type="submit"
              form="patient-edit-form"
              loading={saving}
            >
              Simpan Perubahan
            </Button>
          </>
        ) : (
          <>
            <Button
              key="btn-close-detail"
              type="button"
              variant="secondary"
              onClick={onClose}
            >
              Tutup
            </Button>
            <Button
              key="btn-start-edit"
              type="button"
              variant="primary"
              onClick={handleStartEdit}
            >
              Edit Data Pasien
            </Button>
          </>
        )
      }
    >
      {editing ? (
        <form id="patient-edit-form" onSubmit={handleSubmit} className="space-y-4">
          {submitError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
              {submitError}
            </div>
          )}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Nama Lengkap</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Nomor Telepon</label>
              <input
                type="text"
                required={USE_MOCK}
                value={form.phone}
                onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                placeholder="Contoh: 081234567890"
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                Kategori Pasien
              </label>
              {USE_MOCK ? (
                <select
                  value={form.patientCategory}
                  onChange={(e) => setForm((prev) => ({ ...prev, patientCategory: e.target.value }))}
                  className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                >
                  <option value="Pasien BPJS">Pasien BPJS</option>
                  <option value="Pasien Umum">Pasien Umum</option>
                  <option value="Asuransi Rekanan">Asuransi Rekanan</option>
                </select>
              ) : (
                <>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={form.patientCategory || '-'}
                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500"
                  />
                  <p className="mt-1 text-[11px] text-slate-500">
                    Belum didukung penyimpanan melalui API.
                  </p>
                </>
              )}
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Status Pasien</label>
              <select
                value={form.status}
                onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              >
                <option value="Aktif">Aktif</option>
                <option value="Nonaktif">Nonaktif</option>
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                Riwayat Alergi
              </label>
              <input
                type="text"
                readOnly={!USE_MOCK}
                disabled={!USE_MOCK}
                value={USE_MOCK ? form.allergies : form.allergies || '-'}
                onChange={(e) => setForm((prev) => ({ ...prev, allergies: e.target.value }))}
                className={
                  USE_MOCK
                    ? 'w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none'
                    : 'w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500'
                }
              />
              {!USE_MOCK && (
                <p className="mt-1 text-[11px] text-slate-500">
                  Belum didukung penyimpanan melalui API.
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                Alamat Domisili
              </label>
              <textarea
                rows={2}
                value={form.address}
                onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F2F6FF] p-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#DBEAFE] text-sm font-extrabold text-[#0F3567]">
                {getInitials(patient.name)}
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#0F3567]">{patient.name}</h3>
                <p className="text-xs font-bold text-[#1D5FAD]">{patient.mrn}</p>
              </div>
            </div>
            <Badge status={patient.status} dot>
              {patient.status}
            </Badge>
          </div>

          <div className="grid grid-cols-1 gap-x-6 gap-y-4 px-1 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Jenis Kelamin
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F3567]">{patient.gender}</p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Tanggal Registrasi
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F3567]">
                {formatDate(patient.registrationDate || patient.birthDate)}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Nomor Telepon
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F3567]">{patient.phone || '-'}</p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Email</p>
              <p className="mt-1 truncate text-sm font-semibold text-[#0F3567]">{patient.email}</p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Kategori Pasien
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F3567]">
                {patient.patientCategory || patient.insurance}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Total Kunjungan
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0F3567]">
                {patient.totalVisits != null ? `${patient.totalVisits} Kunjungan` : 'Belum tersedia'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#F2F6FF] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
              Kunjungan Terakhir
            </p>
            {latestVisit ? (
              <p className="mt-1.5 text-sm font-bold text-[#0F3567]">
                {formatDate(latestVisit.date)} — {latestVisit.clinic} ({latestVisit.doctor})
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-500">Belum ada riwayat kunjungan tercatat.</p>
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

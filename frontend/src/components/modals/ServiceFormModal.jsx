import { useState } from 'react'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

function ServiceFormModalContent({ onClose, service, onSubmit, saving }) {
  const [form, setForm] = useState(() => ({
    name: service?.name || '',
    code: service?.code || '',
    fee: String(service?.fee ?? '100000'),
    dailyQuota: String(service?.dailyQuota ?? '25'),
    status: service?.status || 'Aktif',
    room: service?.room || 'Ruang 102',
    description: service?.description || '',
  }))
  const [error, setError] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!form.name.trim() || !form.code.trim() || !form.fee || !form.dailyQuota) {
      setError('Mohon lengkapi nama poliklinik, kode poli, estimasi biaya, dan kuota harian.')
      return
    }
    onSubmit({
      ...form,
      fee: Number(form.fee),
      dailyQuota: Number(form.dailyQuota),
    })
  }

  return (
    <Modal
      open
      onClose={onClose}
      title={service ? 'Edit Layanan Poliklinik' : 'Tambah Layanan Poliklinik'}
      subtitle="Atur identitas poli, tarif konsultasi, dan kuota pasien harian"
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Batal
          </Button>
          <Button type="submit" form="service-form" loading={saving}>
            Simpan Layanan
          </Button>
        </>
      }
    >
      <form id="service-form" onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Nama Layanan / Poliklinik
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="cth: Poli Penyakit Dalam"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Kode Poli
            </label>
            <input
              type="text"
              maxLength={5}
              value={form.code}
              onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
              placeholder="cth: PDM"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm uppercase text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Estimasi Biaya Konsultasi (Rp)
            </label>
            <input
              type="number"
              min="0"
              value={form.fee}
              onChange={(e) => setForm((prev) => ({ ...prev, fee: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Kuota Harian Pasien
            </label>
            <input
              type="number"
              min="1"
              value={form.dailyQuota}
              onChange={(e) => setForm((prev) => ({ ...prev, dailyQuota: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Status Layanan
          </label>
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
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Deskripsi Singkat Layanan
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Jelaskan cakupan pemeriksaan dan tindakan pada poliklinik ini..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
          />
        </div>
      </form>
    </Modal>
  )
}

export function ServiceFormModal({ open, onClose, service, onSubmit, saving = false }) {
  if (!open) return null
  return (
    <ServiceFormModalContent
      key={service?.id || 'new-service'}
      onClose={onClose}
      service={service}
      onSubmit={onSubmit}
      saving={saving}
    />
  )
}

import { useState } from 'react'
import { Button } from '../common/Button'
import { Modal } from '../common/Modal'

function ServiceFormModalContent({ onClose, service, onSubmit, saving }) {
  const [form, setForm] = useState(() => ({
    name: service?.name || '',
    code: service?.code || '',
    fee: String(service?.fee ?? '150000'),
    dailyQuota: String(service?.dailyQuota ?? '30'),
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
      subtitle="Tambahkan layanan medis atau poliklinik baru ke sistem MediFlow"
      size="md"
      footer={
        <>
          <Button variant="softBlue" onClick={onClose} disabled={saving}>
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
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Nama Layanan / Poliklinik
            </label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Poli Jantung & Pembuluh Darah"
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Kode Poli</label>
            <input
              type="text"
              maxLength={12}
              value={form.code}
              onChange={(e) => setForm((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))}
              placeholder="POL-JNT"
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm uppercase text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Estimasi Biaya Konsultasi
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-xs font-bold text-slate-500">
                Rp
              </span>
              <input
                type="number"
                min="0"
                value={form.fee}
                onChange={(e) => setForm((prev) => ({ ...prev, fee: e.target.value }))}
                className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-3.5 pl-10 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
              Kuota Harian Pasien
            </label>
            <input
              type="number"
              min="1"
              value={form.dailyQuota}
              onChange={(e) => setForm((prev) => ({ ...prev, dailyQuota: e.target.value }))}
              className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Status Layanan</label>
          <select
            value={form.status}
            onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}
            className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
          >
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
            Deskripsi Singkat Layanan
          </label>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Layanan pemeriksaan dan konsultasi kesehatan..."
            className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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

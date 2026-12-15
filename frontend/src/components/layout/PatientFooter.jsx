import { useState } from 'react'

export function PatientFooter() {
  const [legalNotice, setLegalNotice] = useState('')

  return (
    <footer className="border-t border-slate-200/80 bg-[#F4F7FC]">
      <div className="mx-auto w-full max-w-7xl px-5 py-8 sm:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-10">
            <h2 className="shrink-0 text-base font-extrabold text-[#0F3567]">MediFlow</h2>
            <p className="max-w-xs text-xs leading-relaxed text-slate-600">
              Platform pintar sistem antrean dan manajemen reservasi klinik modern dengan pembaruan
              kuota dan status konsultasi real-time.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-end sm:gap-10">
            <h2 className="shrink-0 text-sm font-bold text-[#0F3567]">Kontak &amp; Lokasi</h2>
            <div className="space-y-1 text-left text-xs text-slate-600">
              <p>Gedung Pusat Kesehatan MediFlow, Lt. 1-3</p>
              <p>Hotline Gawat Darurat: 1500-119</p>
              <p>
                WhatsApp Bantuan:{' '}
                <a
                  href="https://wa.me/628132018560"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#0F3567] hover:underline"
                >
                  +628132018560
                </a>
              </p>
            </div>
          </div>
        </div>

        {legalNotice && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-3.5 py-2 text-xs font-medium text-[#0F3567]">
            <span>{legalNotice}</span>
            <button
              type="button"
              onClick={() => setLegalNotice('')}
              className="font-bold underline"
            >
              Tutup
            </button>
          </div>
        )}

        <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-500 sm:flex-row">
          <p>© 2025 MediFlow Healthcare Systems. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() =>
                setLegalNotice(
                  'Kebijakan Privasi Rekam Medis: Seluruh data pasien dan rekam medis dijaga kerahasiaannya sesuai regulasi kesehatan nasional.'
                )
              }
              className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0F3567]"
            >
              Kebijakan Privasi Rekam Medis
            </button>
            <button
              type="button"
              onClick={() =>
                setLegalNotice(
                  'Ketentuan Layanan Antrean: Nomor antrean berlaku pada tanggal dan sesi praktik yang dipilih saat reservasi.'
                )
              }
              className="text-xs font-medium text-slate-500 transition-colors hover:text-[#0F3567]"
            >
              Ketentuan Layanan Antrean
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

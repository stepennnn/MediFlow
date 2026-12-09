import { useState } from 'react'

export function PatientFooter() {
  const [legalNotice, setLegalNotice] = useState('')

  return (
    <footer className="border-t border-slate-200/90 bg-white">
      <div className="w-full px-6 py-7 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-12">
            <h2 className="shrink-0 text-base font-extrabold text-[#103766] sm:text-lg">MediFlow</h2>
            <p className="max-w-[325px] text-xs leading-relaxed text-slate-600">
              Platform pintar sistem antrean dan manajemen reservasi klinik
              modern dengan pembaruan kuota dan status konsultasi real-time.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-end sm:gap-5">
            <h2 className="shrink-0 text-base font-extrabold text-[#103766]">Kontak &amp; Lokasi</h2>
            <div className="space-y-1 text-left text-xs text-slate-500">
              <p>Gedung Pusat Kesehatan MediFlow, Lt. 1–3</p>
              <p>Hotline Gawat Darurat: 1500-119</p>
              <p>WhatsApp Bantuan: +62 811-2345-6789</p>
            </div>
          </div>
        </div>

        {legalNotice && (
          <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2 text-xs font-medium text-[#103766]">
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

        <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
          <p>© 2026 MediFlow Healthcare Systems. Seluruh Hak Cipta Dilindungi.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() =>
                setLegalNotice(
                  'Kebijakan Privasi Rekam Medis: Seluruh data pasien dan rekam medis dijaga kerahasiaannya sesuai regulasi kesehatan nasional.'
                )
              }
              className="text-xs font-medium text-slate-500 transition-colors hover:text-[#103766]"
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
              className="text-xs font-medium text-slate-500 transition-colors hover:text-[#103766]"
            >
              Ketentuan Layanan Antrean
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}

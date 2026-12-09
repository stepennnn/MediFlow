import { useState } from 'react'
import {
  ArrowRight,
  Eye,
  EyeOff,
  IdCard,
  Lock,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { useAuth } from '../context/useAuth'

const TOP_NAV_LINKS = ['Beranda', 'Layanan', 'Dokter', 'Cek Antrean']

export function LoginPage() {
  const { isAuthenticated, login } = useAuth()
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('admin@mediflow.id')
  const [password, setPassword] = useState('password123')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoNotice, setInfoNotice] = useState('')

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfoNotice('')

    if (!identifier.trim() || !password.trim()) {
      setError('Mohon lengkapi Email / ID Petugas dan kata sandi.')
      return
    }

    setLoading(true)
    try {
      await login({ identifier, password, remember })
      navigate('/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Gagal masuk ke sistem. Silakan periksa kembali kredensial Anda.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-[#EDF3FC] via-[#F4F7FB] to-[#EEF3FB] text-slate-800">
      <header className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
          <div className="flex items-center">
            <span className="text-lg font-extrabold tracking-tight text-[#0F3567]">MediFlow</span>
          </div>

          <nav className="hidden items-center gap-7 md:flex">
            {TOP_NAV_LINKS.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() =>
                  setInfoNotice(`Halaman "${label}" tersedia pada portal publik pasien MediFlow.`)
                }
                className="text-xs font-semibold text-slate-700 transition-colors hover:text-[#0F3567]"
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4">
            <span className="hidden text-xs font-bold text-[#1D5FAD] sm:inline-flex">
              Portal Petugas
            </span>
            <button
              type="button"
              onClick={() =>
                setInfoNotice('Silakan gunakan Portal Pasien untuk masuk atau mendaftar sebagai pasien.')
              }
              className="hidden text-xs font-semibold text-slate-700 hover:text-[#0F3567] sm:inline-flex"
            >
              Masuk Pasien
            </button>
            <Button
              variant="primary"
              size="sm"
              onClick={() =>
                setInfoNotice('Pendaftaran akun pasien baru dapat dilakukan melalui halaman Portal Pasien.')
              }
            >
              Daftar
            </Button>
            <button
              type="button"
              aria-label="Akun"
              onClick={() =>
                setInfoNotice('Anda sedang berada di halaman Masuk Petugas Klinik MediFlow.')
              }
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0F3567] text-white transition-colors hover:bg-[#0c2b52]"
            >
              <UserRound className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-12 sm:px-6">
        <div className="w-full max-w-[430px] overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-lg shadow-slate-900/5">
          <div className="h-1.5 w-full bg-[#0F3567]" />

          <div className="p-7 sm:p-8">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FF] px-3.5 py-1 text-[10px] font-bold tracking-wider text-[#0F3567]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0F3567]" />
                PORTAL PETUGAS &amp; ADMINISTRASI KLINIK
              </span>
              <p className="mt-4 text-base font-extrabold tracking-tight text-[#0F3567]">
                MediFlow
              </p>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F3567]">
                Masuk Petugas Klinik
              </h1>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                Kelola antrean pasien, triase, dan jadwal praktik dokter secara real-time.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
              >
                {error}
              </div>
            )}

            {infoNotice && (
              <div className="mt-5 rounded-xl border border-blue-200 bg-[#EEF3FF] px-4 py-3 text-xs font-medium text-[#0F3567]">
                {infoNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="staff-identifier"
                  className="mb-1.5 block text-xs font-bold text-[#0F3567]"
                >
                  Email / ID Petugas
                </label>
                <div className="relative">
                  <IdCard className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="staff-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="contoh: staf.resepsionis@mediflow.id atau PTG-001"
                    className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="staff-password" className="text-xs font-bold text-[#0F3567]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoNotice(
                        'Untuk reset kata sandi akun petugas, silakan hubungi Administrator IT Klinik di ekstensi 104.'
                      )
                    }
                    className="text-xs font-semibold text-[#1D5FAD] hover:text-[#0F3567]"
                  >
                    Lupa password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="staff-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi akun petugas"
                    className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    aria-label="Tampilkan atau sembunyikan kata sandi"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-[#0F3567] focus:ring-[#0F3567]"
                  />
                  Ingat sesi perangkat ini
                </label>

                <span className="inline-flex items-center rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[11px] font-semibold text-[#1D4ED8]">
                  TLS 1.3 Terenkripsi
                </span>
              </div>

              <Button
                type="submit"
                size="lg"
                loading={loading}
                iconRight={ArrowRight}
                className="mt-1 w-full"
              >
                Masuk ke Dashboard Petugas
              </Button>
            </form>

            <div className="mt-5 rounded-xl bg-[#F2F6FF] p-3.5">
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#0F3567]" />
                <p className="text-[11px] leading-relaxed text-slate-600">
                  <span className="font-bold text-[#0F3567]">Catatan Keamanan:</span> Akses portal
                  ini hanya diperuntukkan bagi staf resepsionis dan admin klinik terdaftar. Setiap
                  aktivitas login dicatat untuk audit keamanan data medis.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 text-center text-xs text-slate-500">
          <span>Butuh bantuan akses?</span>
          <span className="text-slate-300">•</span>
          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                'IT Support Klinik MediFlow: Helpdesk Ext. 104 • WhatsApp +62 811-2345-6789 • it-support@mediflow.id'
              )
            }
            className="font-semibold text-[#1D5FAD] hover:text-[#0F3567]"
          >
            Hubungi IT Support Klinik
          </button>
        </div>
      </main>

      <footer className="border-t border-slate-200/80 bg-[#F4F7FC]">
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-8">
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
                <p>WhatsApp Bantuan: +62 811-2345-6789</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center justify-between gap-2 border-t border-slate-200/80 pt-4 text-xs text-slate-500 sm:flex-row">
            <p>© 2025 MediFlow Healthcare Systems. Seluruh Hak Cipta Dilindungi.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  setInfoNotice(
                    'Kebijakan Privasi Rekam Medis mengacu pada regulasi kerahasiaan data klinis.'
                  )
                }
                className="text-xs text-slate-500 hover:text-[#0F3567]"
              >
                Kebijakan Privasi Rekam Medis
              </button>
              <button
                type="button"
                onClick={() =>
                  setInfoNotice(
                    'Ketentuan Layanan Antrean berlaku untuk seluruh kunjungan rawat jalan MediFlow.'
                  )
                }
                className="text-xs text-slate-500 hover:text-[#0F3567]"
              >
                Ketentuan Layanan Antrean
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

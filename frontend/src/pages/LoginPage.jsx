import { useState } from 'react'
import {
  Activity,
  Eye,
  EyeOff,
  Headphones,
  Info,
  Lock,
  Mail,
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
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-800">
      <header className="border-b border-slate-200/90 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#103766] text-amber-400 shadow-xs">
                <Activity className="h-5 w-5 stroke-[2.5]" />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[#103766]">MediFlow</span>
            </div>

            <nav className="hidden items-center gap-6 md:flex">
              {TOP_NAV_LINKS.map((label) => (
                <button
                  key={label}
                  type="button"
                  onClick={() =>
                    setInfoNotice(`Halaman "${label}" tersedia pada portal publik pasien MediFlow.`)
                  }
                  className="text-xs font-semibold text-slate-600 transition-colors hover:text-[#103766]"
                >
                  {label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <span className="hidden rounded-lg bg-[#103766]/10 px-2.5 py-1.5 text-xs font-semibold text-[#103766] sm:inline-flex">
              Portal Petugas
            </span>
            <button
              type="button"
              onClick={() =>
                setInfoNotice('Silakan gunakan Portal Pasien untuk masuk atau mendaftar sebagai pasien.')
              }
              className="hidden text-xs font-semibold text-slate-600 hover:text-[#103766] sm:inline-flex"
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
              className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
            >
              <UserRound className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-6">
        <div className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md">
          <div className="h-1.5 w-full bg-[#103766]" />

          <div className="p-6 sm:p-8">
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#103766]/15 bg-[#103766]/8 px-3 py-1 text-[11px] font-bold tracking-wide text-[#103766]">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-500" />
                PORTAL PETUGAS &amp; ADMINISTRASI KLINIK
              </span>
              <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[#103766]">
                MediFlow
              </h1>
              <p className="mt-1 text-sm font-semibold text-slate-700">Masuk Petugas Klinik</p>
              <p className="mt-1 text-xs text-slate-500">
                Kelola antrean live, reservasi pasien, jadwal dokter, dan laporan operasional.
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
              <div className="mt-5 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-xs font-medium text-blue-800">
                {infoNotice}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="staff-identifier"
                  className="mb-1.5 block text-xs font-semibold text-slate-700"
                >
                  Email / ID Petugas
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="staff-identifier"
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin@mediflow.id atau PTG-001"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="staff-password" className="text-xs font-semibold text-slate-700">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setInfoNotice(
                        'Untuk reset kata sandi akun petugas, silakan hubungi Administrator IT Klinik di ekstensi 104.'
                      )
                    }
                    className="text-xs font-semibold text-blue-600 hover:text-blue-700"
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
                    placeholder="Masukkan password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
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
                    className="h-4 w-4 rounded border-slate-300 text-[#103766] focus:ring-[#103766]"
                  />
                  Ingat sesi
                </label>

                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                  <Lock className="h-3 w-3" />
                  TLS 1.3 Terenkripsi
                </span>
              </div>

              <Button type="submit" size="lg" loading={loading} className="w-full">
                Masuk ke Dashboard
              </Button>
            </form>

            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50/75 p-3.5">
              <div className="flex items-start gap-2.5">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div className="text-xs text-amber-900">
                  <p className="font-semibold">Catatan Keamanan</p>
                  <p className="mt-0.5 leading-relaxed text-amber-800">
                    Akses dibatasi hanya untuk petugas klinik resmi. Selalu keluar dari sesi setelah
                    shift berakhir di perangkat loket bersama.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-1.5 text-center text-xs text-slate-500">
          <span>Butuh bantuan akses?</span>
          <span>•</span>
          <button
            type="button"
            onClick={() =>
              setInfoNotice(
                'IT Support Klinik MediFlow: Helpdesk Ext. 104 • WhatsApp +62 811-2345-6789 • it-support@mediflow.id'
              )
            }
            className="inline-flex items-center gap-1 font-semibold text-[#103766] hover:text-blue-700"
          >
            <Headphones className="h-3.5 w-3.5" />
            Hubungi IT Support Klinik
          </button>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-10">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
              <h2 className="shrink-0 text-base font-bold text-[#103766] sm:text-lg">MediFlow</h2>
              <p className="text-xs leading-relaxed text-slate-600">
                Platform pintar sistem antrean dan manajemen reservasi klinik modern dengan pembaruan
                kuota dan status konsultasi real-time.
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-end sm:gap-5">
              <h2 className="shrink-0 text-base font-bold text-[#103766]">Kontak &amp; Lokasi</h2>
              <div className="space-y-1 text-left text-xs text-slate-500">
                <p>Gedung Pusat Kesehatan MediFlow, Lt. 1-3</p>
                <p>Hotline Gawat Darurat: 1500-119</p>
                <p>WhatsApp Bantuan: +62 811-2345-6789</p>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
            <p>© 2026 MediFlow Healthcare Systems. Seluruh Hak Cipta Dilindungi.</p>
            <div className="flex flex-wrap items-center gap-5">
              <button
                type="button"
                onClick={() =>
                  setInfoNotice('Kebijakan Privasi Rekam Medis mengacu pada regulasi kerahasiaan data klinis.')
                }
                className="text-xs text-slate-500 hover:text-[#103766]"
              >
                Kebijakan Privasi Rekam Medis
              </button>
              <button
                type="button"
                onClick={() =>
                  setInfoNotice('Ketentuan Layanan Antrean berlaku untuk seluruh kunjungan rawat jalan MediFlow.')
                }
                className="text-xs text-slate-500 hover:text-[#103766]"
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

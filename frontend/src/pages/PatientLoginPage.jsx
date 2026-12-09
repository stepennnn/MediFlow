import { useState } from 'react'
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { usePatientAuth } from '../context/usePatientAuth'

export function PatientLoginPage() {
  const { isPatientAuthenticated, login } = usePatientAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const registeredEmail = location.state?.registeredEmail || ''
  const registeredSuccess = Boolean(location.state?.registeredSuccess)

  const [email, setEmail] = useState(registeredEmail)
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(
    registeredSuccess ? 'Pendaftaran akun berhasil! Silakan masuk menggunakan email dan kata sandi Anda.' : ''
  )

  if (isPatientAuthenticated) {
    return <Navigate to="/reservasi" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setNotice('')

    if (!email.trim() || !password.trim()) {
      setError('Mohon masukkan email dan kata sandi Anda.')
      return
    }

    setLoading(true)
    try {
      await login({ email, password, remember })
      navigate('/reservasi', { replace: true })
    } catch (err) {
      setError(err.message || 'Gagal masuk ke portal pasien.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] w-full items-center px-6 py-10 lg:px-10 xl:px-12">
      <div className="grid w-full grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          <div>
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-extrabold text-[#103766]">
              PORTAL PASIEN MEDIFLOW
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#103766] sm:text-4xl">
              Selamat Datang Kembali di MediFlow
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Masuk untuk membuat reservasi poliklinik, memantau status nomor antrean secara
              langsung, serta mengelola data rekam medis pribadi Anda.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <svg
              viewBox="0 0 420 180"
              className="h-44 w-full rounded-xl bg-gradient-to-br from-[#F4F7FB] to-blue-50"
              aria-hidden="true"
            >
              <rect x="24" y="24" width="372" height="132" rx="16" fill="#FFFFFF" stroke="#E2E8F0" />
              <rect x="44" y="42" width="120" height="96" rx="12" fill="#103766" />
              <circle cx="104" cy="76" r="18" fill="#F59E0B" />
              <path d="M74 122 C74 103 134 103 134 122" fill="#93C5FD" />
              <rect x="184" y="46" width="188" height="14" rx="7" fill="#103766" opacity="0.9" />
              <rect x="184" y="70" width="144" height="10" rx="5" fill="#94A3B8" opacity="0.55" />
              <rect x="184" y="94" width="84" height="28" rx="8" fill="#DBEAFE" />
              <text x="200" y="112" fill="#103766" fontSize="11" fontWeight="700">
                Meja Admisi
              </text>
              <rect x="278" y="94" width="94" height="28" rx="8" fill="#FEF3C7" />
              <text x="292" y="112" fill="#92400E" fontSize="11" fontWeight="700">
                Check-in Cepat
              </text>
            </svg>
            <p className="mt-3 text-xs font-medium text-slate-500">
              Layanan resepsionis digital terhubung langsung ke jadwal dokter dan loket poliklinik.
            </p>
          </div>

          <div className="flex items-start gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/75 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-emerald-950">
                Akses Aman &amp; Terenkripsi
              </h2>
              <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
                Informasi akun dan riwayat kunjungan Anda dilindungi enkripsi standar layanan
                kesehatan.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="w-full overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md">
            <div className="h-1.5 w-full bg-[#103766]" />
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-6">
                <h2 className="text-xl font-extrabold text-[#103766] sm:text-2xl">
                  Masuk ke Portal Pasien
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Gunakan email yang terdaftar pada akun pasien MediFlow Anda.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                >
                  {error}
                </div>
              )}

              {notice && (
                <div className="mb-4 rounded-xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-xs font-semibold text-[#103766]">
                  {notice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="patient-email"
                    className="mb-1.5 block text-xs font-bold text-slate-700"
                  >
                    Email Pasien
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="patient-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Masukkan alamat email terdaftar"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="patient-password"
                      className="text-xs font-bold text-slate-700"
                    >
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setNotice(
                          'Tautan pemulihan kata sandi dapat diminta melalui WhatsApp Bantuan +62 811-2345-6789.'
                        )
                      }
                      className="text-xs font-bold text-blue-600 hover:text-blue-700"
                    >
                      Lupa kata sandi?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="patient-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#103766] focus:bg-white focus:ring-2 focus:ring-[#103766]/15 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label="Tampilkan atau sembunyikan password"
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-0.5">
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-600">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#103766] focus:ring-[#103766]"
                    />
                    Ingat saya
                  </label>
                </div>

                <Button type="submit" size="lg" loading={loading} className="w-full font-bold">
                  Masuk
                </Button>
              </form>

              <p className="mt-6 text-center text-xs font-medium text-slate-600">
                Belum memiliki akun pasien?{' '}
                <Link to="/register" className="font-extrabold text-[#103766] hover:underline">
                  Daftar Sekarang
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

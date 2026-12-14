import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, Lock, Mail, ShieldCheck, Zap } from 'lucide-react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import loginPatientImg from '../assets/patient/login/login pasien.jpeg'
import { Button } from '../components/common/Button'
import { usePatientAuth } from '../context/usePatientAuth'

function resolveSafeReturnUrl(location) {
  const fromState = location.state?.returnUrl
  const fromQuery = new URLSearchParams(location.search).get('returnUrl')
  const candidate = String(fromState || fromQuery || '').trim()
  if (candidate.startsWith('/') && !candidate.startsWith('//') && candidate !== '/login') {
    return candidate
  }
  return '/dokter'
}

export function PatientLoginPage() {
  const { isPatientAuthenticated, login } = usePatientAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const registeredEmail = location.state?.registeredEmail || ''
  const registeredSuccess = Boolean(location.state?.registeredSuccess)
  const authNotice = location.state?.authNotice || ''
  const returnUrl = resolveSafeReturnUrl(location)

  const [email, setEmail] = useState(registeredEmail)
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(true)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState(
    registeredSuccess
      ? 'Pendaftaran akun berhasil! Silakan masuk menggunakan email dan kata sandi Anda.'
      : authNotice
  )

  if (isPatientAuthenticated) {
    return <Navigate to={returnUrl} replace />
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
      navigate(returnUrl, { replace: true })
    } catch (err) {
      setError(err.message || 'Gagal masuk ke portal pasien.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-140px)] w-full items-center bg-gradient-to-b from-[#EDF3FC] via-[#F4F7FB] to-[#EEF3FB] px-5 py-12 sm:px-8">
      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-6">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EBF2FF] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F3567]">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Portal Mandiri Pasien
            </span>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F3567] sm:text-4xl">
              Selamat Datang Kembali di MediFlow
            </h1>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
              Temukan dokter, pilih layanan, dan jadwalkan kunjungan klinik Anda dengan lebih mudah.
              Pantau nomor antrean tanpa harus terus menunggu di ruang klinik.
            </p>
          </div>

          <div className="rounded-3xl bg-[#EEF3FF]/70 p-4">
            <div className="overflow-hidden rounded-2xl bg-white">
              <img
                src={loginPatientImg}
                alt="Ilustrasi resepsionis dan pendaftaran pasien MediFlow"
                className="h-auto w-full object-cover object-center"
              />
            </div>

            <div className="relative z-10 mx-2 -mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3.5 shadow-md sm:mx-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F3567] text-white">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xs font-extrabold text-[#0F3567]">
                    Akses Aman &amp; Terenkripsi
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Data rekam medis dan antrean klinik Anda terlindungi
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FDE68A] px-2.5 py-1 text-[10px] font-bold text-[#78350F]">
                <Zap className="h-3 w-3" />
                Real-Time
              </span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 lg:pl-8">
          <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-lg shadow-slate-900/5">
            <div className="p-7 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-extrabold text-[#0F3567] sm:text-2xl">
                  Masuk ke Portal Pasien
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">
                  Silakan masukkan kredensial akun MediFlow Anda untuk melanjutkan.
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
                <div className="mb-4 rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-3.5 py-2.5 text-xs font-semibold text-[#0F3567]">
                  {notice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="patient-email"
                    className="mb-1.5 block text-xs font-bold text-[#0F3567]"
                  >
                    Email
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="patient-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nama@email.com"
                      className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="patient-password"
                    className="mb-1.5 block text-xs font-bold text-[#0F3567]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      id="patient-password"
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi"
                      className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-11 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:ring-2 focus:ring-[#0F3567]/15 focus:outline-none"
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
                  <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={(e) => setRemember(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-[#0F3567] focus:ring-[#0F3567]"
                    />
                    Ingat saya
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setNotice(
                        'Tautan pemulihan kata sandi dapat diminta melalui WhatsApp Bantuan +628132018560.'
                      )
                    }
                    className="text-xs font-bold text-[#1D5FAD] hover:text-[#0F3567]"
                  >
                    Lupa kata sandi?
                  </button>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={loading}
                  iconRight={ArrowRight}
                  className="mt-1 w-full font-bold"
                >
                  Masuk
                </Button>
              </form>
            </div>

            <div className="border-t border-slate-100 bg-[#F4F7FC] px-6 py-4 text-center text-xs text-slate-600">
              Belum punya akun?{' '}
              <Link to="/register" className="font-extrabold text-[#0F3567] hover:underline">
                Daftar Sekarang
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

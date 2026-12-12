import { useState } from 'react'
import {
  ArrowRight,
  Clock,
  Eye,
  EyeOff,
  Home,
  IdCard,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Ticket,
  UserPlus,
  Zap,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import registerPatientImg from '../assets/patient/register/registrasi pasien.png'
import { Button } from '../components/common/Button'
import { usePatientAuth } from '../context/usePatientAuth'

export function PatientRegisterPage() {
  const { isPatientAuthenticated, register } = usePatientAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    phone: '',
    birthDate: '',
    gender: 'Laki-laki',
    address: '',
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isPatientAuthenticated) {
    return <Navigate to="/reservasi" replace />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.phone.trim() ||
      !form.birthDate ||
      !form.address.trim()
    ) {
      setError('Mohon lengkapi seluruh kolom pendaftaran pasien.')
      return
    }

    if (form.password.length < 8) {
      setError('Kata sandi minimal terdiri dari 8 karakter.')
      return
    }

    setLoading(true)
    try {
      await register({
  ...form,
  birth_date: form.birthDate,
})
      navigate('/login', {
        replace: true,
        state: { registeredSuccess: true, registeredEmail: form.email },
      })
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan akun pasien.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full bg-gradient-to-b from-[#EDF3FC] via-[#F4F7FB] to-[#EEF3FB] px-5 py-10 sm:px-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-5 lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[#EBF2FF] px-3.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#0F3567]">
              <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
              Portal Pasien Mandiri
            </span>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0F3567] sm:text-4xl">
              Akses Layanan Klinik Lebih Cepat &amp; Terstruktur
            </h1>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
              Buat akun pasien MediFlow untuk menikmati kemudahan pendaftaran poliklinik, pemantauan
              antrean langsung, dan penyimpanan tiket kunjungan dalam satu tempat.
            </p>
          </div>

          <div className="rounded-3xl bg-[#EEF3FF]/80 p-4">
            <div className="overflow-hidden rounded-2xl bg-white">
              <img
                src={registerPatientImg}
                alt="Ilustrasi registrasi pasien dan e-tiket antrean MediFlow"
                className="h-auto w-full object-cover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between px-1 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F3567]">
                <ShieldCheck className="h-4 w-4 text-[#0F3567]" />
                Data Rekam Medis Terenkripsi
              </span>
              <span className="rounded-full bg-[#DBEAFE] px-2.5 py-0.5 text-[10px] font-bold text-[#1D4ED8]">
                24/7 Akses
              </span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold text-[#0F3567]">
                  Reservasi Cepat Tanpa Antre
                </h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Pilih poliklinik dan dokter spesialis tujuan Anda secara online dari mana saja
                  sebelum tiba di klinik.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold text-[#0F3567]">Pantau Antrean Real-Time</h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Lihat estimasi waktu tunggu dan nomor antrean yang sedang dilayani langsung dari
                  layar ponsel Anda.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDE68A] text-[#78350F]">
                <Ticket className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xs font-extrabold text-[#0F3567]">Rekam Tiket Terpusat</h2>
                <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                  Seluruh riwayat kunjungan, kode QR check-in, dan jadwal kontrol tersimpan rapi
                  dalam satu akun.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-lg shadow-slate-900/5">
            <div className="p-6 sm:p-8">
              <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#1D5FAD]">
                    Registrasi Pasien
                  </p>
                  <h2 className="mt-0.5 text-xl font-extrabold text-[#0F3567] sm:text-2xl">
                    Daftar Akun Pasien Baru
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EEF3FF] px-3 py-1 text-[11px] font-bold text-[#0F3567]">
                  <UserPlus className="h-3.5 w-3.5 text-[#1D5FAD]" />
                  Langkah 1 dari 1
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                >
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <IdCard className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Masukkan nama lengkap sesuai KTP"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Email</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="nama@email.com"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                        placeholder="Minimal 8 karakter"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-10 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label="Tampilkan atau sembunyikan kata sandi"
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
  <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
    Konfirmasi Password
  </label>
  <input
    type="password"
    name="password_confirmation"
    value={form.password_confirmation}
    onChange={(e) =>
      setForm((prev) => ({
        ...prev,
        password_confirmation: e.target.value,
      }))
    }
    placeholder="Ulangi kata sandi"
    className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
  />
</div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Nomor Telepon
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="08xxxxxxxxxx"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                      className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Jenis Kelamin
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {['Laki-laki', 'Perempuan'].map((genderOption) => {
                        const selected = form.gender === genderOption
                        return (
                          <button
                            key={genderOption}
                            type="button"
                            onClick={() => setForm((prev) => ({ ...prev, gender: genderOption }))}
                            className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                              selected
                                ? 'bg-[#0F3567] text-white shadow-xs'
                                : 'bg-[#F1F5FA] text-slate-700 hover:bg-[#E2E8F0]'
                            }`}
                          >
                            {genderOption}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Alamat Lengkap
                    </label>
                    <div className="relative">
                      <Home className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-slate-400" />
                      <textarea
                        rows={3}
                        value={form.address}
                        onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                        placeholder="Nama jalan, nomor rumah, RT/RW, kecamatan, kota"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-3.5 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  loading={loading}
                  iconRight={ArrowRight}
                  className="mt-2 w-full font-bold"
                >
                  Daftar Sekarang
                </Button>
              </form>

              <p className="mt-5 text-center text-xs text-slate-600">
                Sudah memiliki akun?{' '}
                <Link to="/login" className="font-extrabold text-[#1D5FAD] hover:text-[#0F3567]">
                  Masuk di sini
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import {
  Activity,
  CalendarCheck,
  Clock,
  Eye,
  EyeOff,
  FileCheck2,
  Lock,
  Mail,
  Phone,
  User,
} from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'
import { usePatientAuth } from '../context/usePatientAuth'

export function PatientRegisterPage() {
  const { isPatientAuthenticated, register } = usePatientAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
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
      await register(form)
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
    <div className="w-full px-6 py-10 lg:px-10 xl:px-12">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-5">
          <div>
            <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1 text-xs font-extrabold text-[#103766]">
              REGISTRASI PASIEN BARU
            </span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[#103766] sm:text-4xl">
              Akses Layanan Klinik Lebih Cepat &amp; Terstruktur
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600 sm:text-base">
              Buat akun pasien satu kali untuk memesan jadwal poliklinik, menyimpan e-tiket
              digital, dan memantau giliran pemeriksaan secara real-time.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="rounded-xl bg-gradient-to-br from-[#103766] to-[#0c2b52] p-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-extrabold tracking-wider uppercase">
                    E-Tiket Antrean Digital
                  </span>
                </div>
                <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-xs font-extrabold text-slate-950">
                  Aktif Otomatis
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between">
                <div>
                  <p className="text-xs text-blue-200">Contoh Nomor Antrean</p>
                  <p className="text-3xl font-extrabold text-amber-300">A-014</p>
                </div>
                <div className="text-right text-xs text-blue-100">
                  <p className="font-bold">Poli Penyakit Dalam</p>
                  <p>Estimasi Tunggu: ±12 mnt</p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#103766]">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#103766]">
                  Reservasi Cepat Tanpa Antre
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Pilih poli, dokter spesialis, dan sesi praktik langsung dari ponsel atau laptop.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#103766]">
                  Pantau Antrean Real-Time
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Ketahui sisa antrean di depan Anda dan datang tepat waktu sebelum dipanggil.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <FileCheck2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-[#103766]">Rekam Tiket Terpusat</h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  Semua kode booking, nomor rekam medis, dan riwayat kunjungan tersimpan rapi.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-md">
            <div className="h-1.5 w-full bg-[#103766]" />
            <div className="p-6 sm:p-8 lg:p-10">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-[#103766] sm:text-2xl">
                    Daftar Akun Pasien Baru
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-500">
                    Lengkapi data identitas pasien untuk pembuatan Nomor Rekam Medis.
                  </p>
                </div>
                <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-extrabold text-[#103766]">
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
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Nama Lengkap
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        placeholder="Masukkan nama lengkap sesuai KTP"
                        className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                        placeholder="nama@email.com"
                        className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Password (min. 8 karakter)
                    </label>
                    <div className="relative">
                      <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={form.password}
                        onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                        placeholder="Minimal 8 karakter"
                        className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-10 pl-10 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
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
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Nomor Telepon
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                        placeholder="0812-xxxx-xxxx"
                        className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-4 pl-10 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={form.birthDate}
                      onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.target.value }))}
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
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
                            className={`rounded-xl border px-4 py-2.5 text-xs font-extrabold transition-all ${
                              selected
                                ? 'border-[#103766] bg-[#103766] text-white shadow-xs'
                                : 'border-slate-200 bg-[#F4F7FB] text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {genderOption}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Alamat Lengkap
                    </label>
                    <textarea
                      rows={3}
                      value={form.address}
                      onChange={(e) => setForm((prev) => ({ ...prev, address: e.target.value }))}
                      placeholder="Masukkan alamat domisili lengkap beserta kecamatan & kota"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <Button type="submit" size="lg" loading={loading} className="w-full font-bold">
                  Daftar Sekarang
                </Button>
              </form>

              <p className="mt-6 text-center text-xs font-medium text-slate-600">
                Sudah memiliki akun pasien?{' '}
                <Link to="/login" className="font-extrabold text-[#103766] hover:underline">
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

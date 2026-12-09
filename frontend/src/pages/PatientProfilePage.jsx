import { useEffect, useMemo, useState } from 'react'
import {
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  History,
  KeyRound,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  User,
  XCircle,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { PatientTicketModal } from '../components/modals/PatientTicketModal'
import { usePatientAuth } from '../context/usePatientAuth'
import { patientPortalService } from '../services/patientPortalService'
import { formatDate, getInitials } from '../utils/formatters'

const PAGE_SIZE = 5

const INITIAL_FALLBACK_PATIENT = {
  id: 'PAT-01',
  name: 'Bpk. Ahmad Fauzi',
  email: 'ahmad.fauzi@gmail.com',
  mrn: 'MF-88219',
  category: 'JKN / BPJS Mandiri',
  phone: '0812-3456-7890',
  birthDate: '1985-04-12',
  gender: 'Laki-laki',
  address: 'Jl. Merdeka Raya No. 48, Kec. Sukajadi, Kota Bandung',
  verified: true,
}

export function PatientProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { patient, updateProfile } = usePatientAuth()
  const activePatient = patient || INITIAL_FALLBACK_PATIENT

  const initialTab = searchParams.get('tab') || 'profil'
  const [activeTab, setActiveTab] = useState(
    ['profil', 'password', 'riwayat'].includes(initialTab) ? initialTab : 'profil'
  )

  const [profileForm, setProfileForm] = useState(() => ({
    name: activePatient.name,
    email: activePatient.email,
    phone: activePatient.phone,
    birthDate: activePatient.birthDate,
    gender: activePatient.gender,
    address: activePatient.address,
  }))
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileSuccess, setProfileSuccess] = useState('')
  const [profileError, setProfileError] = useState('')

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  })
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordSuccess, setPasswordSuccess] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const [reservations, setReservations] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua Status')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTicket, setSelectedTicket] = useState(null)

  useEffect(() => {
    let active = true
    patientPortalService
      .getReservations()
      .then((items) => {
        if (!active) return
        setReservations(items)
      })
      .catch((err) => {
        if (!active) return
        setHistoryError(err.message || 'Gagal memuat riwayat reservasi.')
      })
      .finally(() => {
        if (active) setHistoryLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    if (!profileForm.name.trim() || !profileForm.email.trim()) {
      setProfileError('Nama lengkap dan email wajib diisi.')
      return
    }
    setProfileSaving(true)
    try {
      await updateProfile(profileForm)
      setProfileSuccess('Perubahan data profil pasien berhasil disimpan.')
    } catch (err) {
      setProfileError(err.message || 'Gagal menyimpan perubahan profil.')
    } finally {
      setProfileSaving(false)
    }
  }

  const handleCancelProfile = () => {
    setProfileForm({
      name: activePatient.name,
      email: activePatient.email,
      phone: activePatient.phone,
      birthDate: activePatient.birthDate,
      gender: activePatient.gender,
      address: activePatient.address,
    })
    setProfileError('')
    setProfileSuccess('')
  }

  const hasMinLength = passwordForm.newPassword.length >= 8
  const hasNumber = /\d/.test(passwordForm.newPassword)

  const handleSavePassword = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')

    if (!passwordForm.currentPassword) {
      setPasswordError('Masukkan kata sandi saat ini terlebih dahulu.')
      return
    }
    if (!hasMinLength || !hasNumber) {
      setPasswordError('Password baru harus minimal 8 karakter dan mengandung angka.')
      return
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Konfirmasi password baru tidak sesuai.')
      return
    }

    setPasswordSaving(true)
    try {
      await patientPortalService.updatePassword(activePatient.id, {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      })
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordSuccess('Kata sandi akun pasien berhasil diperbarui.')
    } catch (err) {
      setPasswordError(err.message || 'Gagal memperbarui kata sandi.')
    } finally {
      setPasswordSaving(false)
    }
  }

  const historySummary = useMemo(() => {
    const total = reservations.length
    const activeCount = reservations.filter(
      (item) => item.status === 'Menunggu' || item.status === 'Dikonfirmasi'
    ).length
    const doneCount = reservations.filter((item) => item.status === 'Selesai').length
    const canceledCount = reservations.filter((item) => item.status === 'Dibatalkan').length
    return { total, activeCount, doneCount, canceledCount }
  }, [reservations])

  const filteredReservations = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return reservations.filter((item) => {
      const matchesStatus = statusFilter === 'Semua Status' || item.status === statusFilter
      const matchesDate = !dateFilter || item.date === dateFilter
      const matchesQuery =
        !query ||
        item.bookingCode.toLowerCase().includes(query) ||
        item.doctorName.toLowerCase().includes(query) ||
        item.clinicName.toLowerCase().includes(query)
      return matchesStatus && matchesDate && matchesQuery
    })
  }, [reservations, searchQuery, dateFilter, statusFilter])

  const paginatedReservations = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE
    return filteredReservations.slice(start, start + PAGE_SIZE)
  }, [filteredReservations, currentPage])

  const resetHistoryFilters = () => {
    setSearchQuery('')
    setDateFilter('')
    setStatusFilter('Semua Status')
    setCurrentPage(1)
  }

  return (
    <div className="w-full space-y-6 px-6 py-8 lg:px-10 xl:px-12">
      <div>
        <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
          <Link to="/dokter" className="hover:text-[#103766]">
            Direktori Dokter
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-extrabold text-[#103766]">Profil &amp; Pengaturan Akun</span>
        </nav>
        <h1 className="mt-2 text-3xl font-extrabold text-[#103766] sm:text-4xl">
          Profil &amp; Pengaturan Akun Pasien
        </h1>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#103766] text-lg font-extrabold text-amber-300">
                {getInitials(activePatient.name)}
              </div>
              <div className="min-w-0">
                <Badge variant="emerald" dot>
                  Terverifikasi
                </Badge>
                <h2 className="mt-1.5 truncate text-base font-extrabold text-slate-900">
                  {activePatient.name}
                </h2>
                <p className="text-xs font-bold text-[#103766]">
                  No. Rekam Medis {activePatient.mrn}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-slate-100 bg-[#F4F7FB] px-3.5 py-2.5 text-xs">
              <span className="text-slate-500">Kategori Kepesertaan: </span>
              <strong className="font-bold text-[#103766]">{activePatient.category}</strong>
            </div>

            <nav className="mt-5 space-y-1.5 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => handleTabChange('profil')}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                  activeTab === 'profil'
                    ? 'bg-[#103766] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <User className="h-4 w-4 shrink-0" />
                <span>Informasi Pribadi</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('password')}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                  activeTab === 'password'
                    ? 'bg-[#103766] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <KeyRound className="h-4 w-4 shrink-0" />
                <span>Ubah Kata Sandi</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabChange('riwayat')}
                className={`flex w-full items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                  activeTab === 'riwayat'
                    ? 'bg-[#103766] text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <History className="h-4 w-4 shrink-0" />
                  Riwayat Reservasi
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    activeTab === 'riwayat'
                      ? 'bg-amber-400 text-[#103766]'
                      : 'bg-blue-50 text-[#103766]'
                  }`}
                >
                  {historySummary.activeCount}
                </span>
              </button>
            </nav>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div className="text-xs">
                <p className="font-extrabold text-emerald-950">Butuh Bantuan Klinik?</p>
                <p className="mt-0.5 text-emerald-800">
                  Hubungi WhatsApp resmi MediFlow untuk perubahan jadwal mendadak.
                </p>
                <a
                  href="https://wa.me/6281123456789"
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block font-bold text-emerald-700 underline"
                >
                  Chat WhatsApp Klinik
                </a>
              </div>
            </div>
          </div>
        </aside>

        <section className="lg:col-span-8 xl:col-span-9">
          {activeTab === 'profil' && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-[#103766]">Informasi Pribadi</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Perbarui data kontak dan alamat domisili Anda untuk kebutuhan reservasi.
                </p>
              </div>

              {profileSuccess && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                  {profileSuccess}
                </div>
              )}
              {profileError && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                  {profileError}
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      value={profileForm.name}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Email
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Nomor Telepon
                    </label>
                    <input
                      type="text"
                      value={profileForm.phone}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Tanggal Lahir
                    </label>
                    <input
                      type="date"
                      value={profileForm.birthDate}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, birthDate: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Jenis Kelamin
                    </label>
                    <select
                      value={profileForm.gender}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, gender: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    >
                      <option value="Laki-laki">Laki-laki</option>
                      <option value="Perempuan">Perempuan</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-xs font-bold text-slate-700">
                      Alamat Lengkap
                    </label>
                    <textarea
                      rows={3}
                      value={profileForm.address}
                      onChange={(e) =>
                        setProfileForm((prev) => ({ ...prev, address: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <Button variant="secondary" onClick={handleCancelProfile} className="font-bold">
                    Batalkan
                  </Button>
                  <Button type="submit" loading={profileSaving} className="font-bold">
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'password' && (
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="border-b border-slate-100 pb-4">
                <h2 className="text-xl font-extrabold text-[#103766]">Ubah Kata Sandi</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  Pastikan kata sandi baru minimal 8 karakter dan mengandung angka.
                </p>
              </div>

              {passwordSuccess && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
                  {passwordSuccess}
                </div>
              )}
              {passwordError && (
                <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                  {passwordError}
                </div>
              )}

              <form onSubmit={handleSavePassword} className="mt-5 space-y-4">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Password Saat Ini
                  </label>
                  <div className="relative">
                    <input
                      type={showCurrentPassword ? 'text' : 'password'}
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                      }
                      placeholder="Masukkan password saat ini"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-11 pl-3.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword((prev) => !prev)}
                      aria-label="Tampilkan atau sembunyikan password saat ini"
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showCurrentPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                      }
                      placeholder="Masukkan password baru"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-11 pl-3.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label="Tampilkan atau sembunyikan password baru"
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 space-y-1.5 rounded-xl border border-slate-100 bg-[#F4F7FB] p-3 text-xs">
                    <p
                      className={`flex items-center gap-2 font-bold ${
                        hasMinLength ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {hasMinLength ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      Minimal 8 karakter
                    </p>
                    <p
                      className={`flex items-center gap-2 font-bold ${
                        hasNumber ? 'text-emerald-700' : 'text-slate-500'
                      }`}
                    >
                      {hasNumber ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-slate-400" />
                      )}
                      Mengandung angka (0-9)
                    </p>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700">
                    Konfirmasi Password Baru
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                      }
                      placeholder="Ulangi password baru"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-11 pl-3.5 text-sm text-slate-900 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label="Tampilkan atau sembunyikan konfirmasi password baru"
                      className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5 border-t border-slate-100 pt-4">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
                      setPasswordError('')
                      setPasswordSuccess('')
                    }}
                    className="font-bold"
                  >
                    Batalkan
                  </Button>
                  <Button type="submit" loading={passwordSaving} className="font-bold">
                    Simpan Perubahan
                  </Button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'riwayat' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-extrabold text-[#103766]">Riwayat Reservasi</h2>
                  <p className="text-xs text-slate-500">
                    Pantau seluruh tiket kunjungan Anda dari yang aktif hingga selesai.
                  </p>
                </div>
                <Link to="/reservasi">
                  <Button variant="primary" size="sm" icon={Plus} className="font-bold">
                    Buat Reservasi Baru
                  </Button>
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    TOTAL KUNJUNGAN
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-[#103766]">
                    {historySummary.total}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                    AKTIF / MENUNGGU
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-amber-700">
                    {historySummary.activeCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                    SELESAI
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-emerald-700">
                    {historySummary.doneCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-rose-200 bg-rose-50/70 p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-800">
                    DIBATALKAN
                  </p>
                  <p className="mt-1.5 text-2xl font-extrabold text-rose-700">
                    {historySummary.canceledCount}
                  </p>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs">
                <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-12">
                  <div className="relative md:col-span-4">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value)
                        setCurrentPage(1)
                      }}
                      placeholder="Cari kode booking, dokter, atau poli..."
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] py-2.5 pr-3 pl-10 text-sm text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <input
                      type="date"
                      value={dateFilter}
                      onChange={(e) => {
                        setDateFilter(e.target.value)
                        setCurrentPage(1)
                      }}
                      aria-label="Filter tanggal kunjungan"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 py-2.5 text-sm text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <select
                      value={statusFilter}
                      onChange={(e) => {
                        setStatusFilter(e.target.value)
                        setCurrentPage(1)
                      }}
                      aria-label="Filter status reservasi"
                      className="w-full rounded-xl border border-slate-200 bg-[#F4F7FB] px-3 py-2.5 text-sm font-bold text-slate-800 focus:border-[#103766] focus:bg-white focus:outline-none"
                    >
                      <option value="Semua Status">Semua Status</option>
                      <option value="Menunggu">Menunggu</option>
                      <option value="Dikonfirmasi">Dikonfirmasi</option>
                      <option value="Selesai">Selesai</option>
                      <option value="Dibatalkan">Dibatalkan</option>
                    </select>
                  </div>

                  <div className="md:col-span-2">
                    <Button
                      variant="secondary"
                      size="md"
                      icon={RotateCcw}
                      onClick={resetHistoryFilters}
                      title="Reset Filter"
                      className="w-full font-bold"
                    >
                      Reset Filter
                    </Button>
                  </div>
                </div>

                {historyError && <ErrorBanner message={historyError} />}

                {historyLoading ? (
                  <LoadingState message="Memuat riwayat reservasi..." rows={4} />
                ) : filteredReservations.length === 0 ? (
                  <EmptyState
                    icon={CalendarCheck}
                    title="Riwayat reservasi tidak ditemukan"
                    description="Tidak ada kunjungan yang sesuai dengan filter pencarian atau tanggal."
                    actionLabel="Reset Filter"
                    onAction={resetHistoryFilters}
                  />
                ) : (
                  <>
                    <div className="overflow-x-auto">
                      <table className="w-full min-w-[680px] text-left text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-500">
                            <th className="pb-3 pr-3">Kode</th>
                            <th className="pb-3 pr-3">Poliklinik &amp; Dokter</th>
                            <th className="pb-3 pr-3">Tanggal &amp; Sesi</th>
                            <th className="pb-3 pr-3">Antrean</th>
                            <th className="pb-3 pr-3">Status</th>
                            <th className="pb-3 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {paginatedReservations.map((item) => (
                            <tr key={item.id} className="hover:bg-slate-50/80">
                              <td className="py-3.5 pr-3 font-extrabold text-[#103766]">
                                {item.bookingCode}
                              </td>
                              <td className="py-3.5 pr-3">
                                <p className="font-bold text-slate-900">{item.clinicName}</p>
                                <p className="text-xs text-slate-500">{item.doctorName}</p>
                              </td>
                              <td className="py-3.5 pr-3 text-xs text-slate-600">
                                <p className="font-bold text-slate-800">{formatDate(item.date)}</p>
                                <p>{item.sessionLabel}</p>
                              </td>
                              <td className="py-3.5 pr-3">
                                <span className="inline-flex rounded-lg bg-[#103766]/10 px-2.5 py-1 text-xs font-extrabold text-[#103766]">
                                  {item.queueNumber}
                                </span>
                              </td>
                              <td className="py-3.5 pr-3">
                                <Badge status={item.status} dot>
                                  {item.status}
                                </Badge>
                              </td>
                              <td className="py-3.5 text-right">
                                <Button
                                  variant="secondary"
                                  size="sm"
                                  icon={Eye}
                                  onClick={() => setSelectedTicket(item)}
                                  className="font-bold"
                                >
                                  Lihat Tiket
                                </Button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <Pagination
                      currentPage={currentPage}
                      totalItems={filteredReservations.length}
                      pageSize={PAGE_SIZE}
                      onPageChange={setCurrentPage}
                      itemLabel="riwayat"
                    />
                  </>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      <PatientTicketModal
        open={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        ticket={selectedTicket}
      />
    </div>
  )
}

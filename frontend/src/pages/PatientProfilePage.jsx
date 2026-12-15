import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Headphones,
  History,
  Lock,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldCheck,
  User,
  XCircle,
} from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { Badge } from '../components/common/Badge'
import { Button } from '../components/common/Button'
import { ConfirmDialog } from '../components/common/ConfirmDialog'
import { EmptyState } from '../components/common/EmptyState'
import { ErrorBanner } from '../components/common/ErrorBanner'
import { LoadingState } from '../components/common/LoadingState'
import { Pagination } from '../components/common/Pagination'
import { PatientTicketModal } from '../components/modals/PatientTicketModal'
import { usePatientAuth } from '../context/usePatientAuth'
import { USE_MOCK } from '../services/apiClient'
import { patientPortalService } from '../services/patientPortalService'
import { formatDate, getInitials } from '../utils/formatters'

const PAGE_SIZE = 6

const CANCELLABLE_RAW_STATUSES = new Set(['pending', 'confirmed', 'checked_in'])
const NON_CANCELLABLE_RAW_STATUSES = new Set(['cancelled', 'canceled', 'completed'])
const CANCELLABLE_MOCK_STATUSES = new Set(['menunggu', 'dikonfirmasi', 'terkonfirmasi', 'check-in'])

function canCancelReservation(item) {
  if (!item) return false
  if (!USE_MOCK || 'rawStatus' in item) {
    if (item.rawStatus === undefined || item.rawStatus === null) return false
    const normalizedRaw = String(item.rawStatus).trim().toLowerCase()
    if (NON_CANCELLABLE_RAW_STATUSES.has(normalizedRaw)) return false
    return CANCELLABLE_RAW_STATUSES.has(normalizedRaw)
  }
  const normalizedLabel = String(item.status || '').trim().toLowerCase()
  return CANCELLABLE_MOCK_STATUSES.has(normalizedLabel)
}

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
  const [historySuccess, setHistorySuccess] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua Status')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancellingId, setCancellingId] = useState(null)

  useEffect(() => {
    let active = true
    patientPortalService
      .getReservations()
      .then((items) => {
        if (!active) return
        setReservations(items)
        setHistoryError('')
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
  }, [activeTab])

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
        confirmPassword: passwordForm.confirmPassword,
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
      (item) =>
        item.status === 'Menunggu' ||
        item.status === 'Dikonfirmasi' ||
        item.status === 'Check-In'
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

  const handleConfirmCancel = async () => {
    if (!cancelTarget || cancellingId !== null) return
    const target = cancelTarget
    setCancellingId(target.id)
    setHistoryError('')
    setHistorySuccess('')

    try {
      await patientPortalService.cancelReservation(target.id)
    } catch (err) {
      setCancelTarget(null)
      setHistoryError(err.message || 'Gagal membatalkan reservasi.')
      setCancellingId(null)
      return
    }

    setCancelTarget(null)
    setHistorySuccess(`Reservasi ${target.bookingCode} berhasil dibatalkan.`)

    try {
      const updatedList = await patientPortalService.getReservations()
      setReservations(updatedList)
    } catch {
      setHistoryError(
        'Pembatalan reservasi berhasil, tetapi riwayat belum dapat diperbarui. Silakan muat ulang halaman.'
      )
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="w-full bg-[#F4F7FB] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-[#0F3567] sm:text-3xl">
              Profil &amp; Pengaturan Akun Pasien
            </h1>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {activeTab === 'riwayat'
                ? 'Kelola informasi pribadi, keamanan akun, serta pantau seluruh riwayat kunjungan dan tiket antrean Anda.'
                : 'Kelola identitas rekam medis, informasi kontak, dan keamanan akun MediFlow Anda.'}
            </p>
          </div>

          {activeTab === 'riwayat' ? (
            <Link to="/reservasi">
              <Button variant="primary" size="sm" icon={Plus} className="font-bold">
                Buat Reservasi Baru
              </Button>
            </Link>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#0F3567] shadow-2xs">
              <ShieldCheck className="h-4 w-4 text-[#1D5FAD]" />
              Sinkronisasi SatuSehat Aktif
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          <aside className="space-y-4 lg:col-span-4 xl:col-span-3">
            <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
              <div className="flex items-center gap-3.5">
                <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-full bg-[#0B2C5A] text-base font-extrabold text-white">
                  {getInitials(activePatient.name)}
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2FF] px-2.5 py-0.5 text-[10px] font-bold text-[#1D5FAD]">
                    <CheckCircle2 className="h-3 w-3" />
                    Terverifikasi
                  </span>
                  <h2 className="mt-1 truncate text-sm font-extrabold text-[#0F3567]">
                    {activePatient.name}
                  </h2>
                  <p className="truncate text-[11px] text-slate-500">{activePatient.email}</p>
                </div>
              </div>

              <div className="mt-4 space-y-2 rounded-xl bg-[#F4F7FC] p-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">No. Rekam Medis</span>
                  <span className="font-extrabold text-[#0F3567]">{activePatient.mrn}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500">Kategori</span>
                  <span className="rounded-md bg-[#EBF2FF] px-2 py-0.5 text-[11px] font-bold text-[#174985]">
                    {activePatient.category}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-3 shadow-xs">
              <nav className="space-y-1">
                <button
                  type="button"
                  onClick={() => handleTabChange('profil')}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                    activeTab === 'profil'
                      ? 'bg-[#EBF2FF] text-[#0F3567]'
                      : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0F3567]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <User className="h-4 w-4 text-[#1D5FAD]" />
                    Informasi Pribadi
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={() => handleTabChange('password')}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                    activeTab === 'password'
                      ? 'bg-[#EBF2FF] text-[#0F3567]'
                      : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0F3567]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Lock className="h-4 w-4 text-[#1D5FAD]" />
                    Ubah Kata Sandi
                  </span>
                  {activeTab === 'password' ? (
                    <span className="h-2 w-2 rounded-full bg-[#1D5FAD]" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => handleTabChange('riwayat')}
                  className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-xs font-bold transition-all ${
                    activeTab === 'riwayat'
                      ? 'bg-[#EBF2FF] text-[#0F3567]'
                      : 'text-slate-600 hover:bg-[#F4F7FC] hover:text-[#0F3567]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <History className="h-4 w-4 text-[#1D5FAD]" />
                    Riwayat Reservasi
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                      activeTab === 'riwayat'
                        ? 'bg-[#0B2C5A] text-white'
                        : 'bg-[#EEF3FF] text-[#1D5FAD]'
                    }`}
                  >
                    {historySummary.total}
                  </span>
                </button>
              </nav>
            </div>

            <div className="rounded-2xl bg-[#EEF3FF]/80 p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-[#1D5FAD]">
                  <Headphones className="h-4 w-4" />
                </div>
                <div className="text-xs">
                  <p className="font-extrabold text-[#0F3567]">Butuh Bantuan Jadwal?</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500">
                    Hubungi resepsionis MediFlow jika ingin menjadwalkan ulang kunjungan Anda.
                  </p>
                  <a
                    href="https://wa.me/628132018560"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#1D5FAD] hover:text-[#0F3567]"
                  >
                    Chat WhatsApp Klinik
                    <ArrowRight className="h-3 w-3" />
                  </a>
                </div>
              </div>
            </div>
          </aside>

          <section className="lg:col-span-8 xl:col-span-9">
            {activeTab === 'profil' && (
              <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-xs sm:p-7">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-extrabold text-[#0F3567]">Informasi Pribadi</h2>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Pastikan data diri Anda sesuai dengan kartu identitas (KTP) dan kepesertaan
                      JKN.
                    </p>
                  </div>
                  <span className="rounded-full bg-[#F4F7FC] px-3 py-1 text-[11px] font-semibold text-slate-500">
                    {activePatient.updatedAt
                      ? `Terakhir diperbarui: ${formatDate(String(activePatient.updatedAt).slice(0, 10))}`
                      : 'Profil Akun Pasien'}
                  </span>
                </div>

                {profileSuccess && (
                  <div className="mt-4 rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-bold text-[#0F3567]">
                    {profileSuccess}
                  </div>
                )}
                {profileError && (
                  <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                    {profileError}
                  </div>
                )}

                <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                        Nama Lengkap
                      </label>
                      <input
                        type="text"
                        value={profileForm.name}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, name: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">Email</label>
                      <input
                        type="email"
                        value={profileForm.email}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                        Nomor Telepon
                      </label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, phone: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                        Tanggal Lahir
                      </label>
                      <input
                        type="date"
                        value={profileForm.birthDate}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, birthDate: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                        Jenis Kelamin
                      </label>
                      <select
                        value={profileForm.gender}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, gender: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      >
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                      </select>
                    </div>

                    <div className="sm:col-span-2">
                      <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                        Alamat Lengkap
                      </label>
                      <textarea
                        rows={3}
                        value={profileForm.address}
                        onChange={(e) =>
                          setProfileForm((prev) => ({ ...prev, address: e.target.value }))
                        }
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] px-4 py-2.5 text-sm text-slate-900 focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap justify-end gap-2.5 pt-3">
                    <Button variant="softBlue" onClick={handleCancelProfile} className="font-bold">
                      Batalkan
                    </Button>
                    <Button type="submit" icon={Save} loading={profileSaving} className="font-bold">
                      Simpan Perubahan
                    </Button>
                  </div>
                </form>
              </div>
            )}

            {activeTab === 'password' && (
              <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-xs sm:p-7">
                <div>
                  <h2 className="inline-flex items-center gap-2 text-lg font-extrabold text-[#0F3567]">
                    <ShieldCheck className="h-5 w-5 text-[#1D5FAD]" />
                    Ubah Kata Sandi
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">
                    Pastikan akun MediFlow Anda tetap aman dengan menggunakan kata sandi yang kuat
                    dan tidak digunakan pada layanan lain.
                  </p>
                </div>

                {passwordSuccess && (
                  <div className="mt-4 rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-bold text-[#0F3567]">
                    {passwordSuccess}
                  </div>
                )}
                {passwordError && (
                  <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-rose-700">
                    {passwordError}
                  </div>
                )}

                <form onSubmit={handleSavePassword} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Password Saat Ini
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? 'text' : 'password'}
                        value={passwordForm.currentPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))
                        }
                        placeholder="Masukkan kata sandi saat ini"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-11 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Password Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? 'text' : 'password'}
                        value={passwordForm.newPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))
                        }
                        placeholder="Masukkan kata sandi baru"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-11 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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

                    <div className="mt-3 rounded-xl bg-[#F4F7FC] p-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Ketentuan Keamanan
                      </p>
                      <div className="mt-2 grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
                        <p
                          className={`inline-flex items-center gap-2 font-medium ${
                            hasMinLength ? 'text-[#0F3567]' : 'text-slate-500'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 ${
                              hasMinLength ? 'text-[#1D5FAD]' : 'text-slate-300'
                            }`}
                          />
                          Minimal 8 karakter
                        </p>
                        <p
                          className={`inline-flex items-center gap-2 font-medium ${
                            hasNumber ? 'text-[#0F3567]' : 'text-slate-500'
                          }`}
                        >
                          <CheckCircle2
                            className={`h-4 w-4 ${hasNumber ? 'text-[#1D5FAD]' : 'text-slate-300'}`}
                          />
                          Kombinasi huruf &amp; angka
                        </p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#0F3567]">
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        value={passwordForm.confirmPassword}
                        onChange={(e) =>
                          setPasswordForm((prev) => ({ ...prev, confirmPassword: e.target.value }))
                        }
                        placeholder="Ulangi kata sandi baru"
                        className="w-full rounded-xl border border-transparent bg-[#F1F5FA] py-2.5 pr-11 pl-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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

                  <div className="flex flex-wrap justify-end gap-2.5 pt-3">
                    <Button
                      variant="softBlue"
                      onClick={() => {
                        setPasswordForm({
                          currentPassword: '',
                          newPassword: '',
                          confirmPassword: '',
                        })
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
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Total Kunjungan
                      </p>
                      <p className="text-xl font-extrabold text-[#0F3567]">
                        {historySummary.total}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#1D5FAD]">
                      <Clock className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Aktif / Menunggu
                      </p>
                      <p className="text-xl font-extrabold text-[#1D5FAD]">
                        {historySummary.activeCount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF3FF] text-[#0F3567]">
                      <CheckCircle2 className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Selesai
                      </p>
                      <p className="text-xl font-extrabold text-[#0F3567]">
                        {historySummary.doneCount}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-xs">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FEE2E2] text-[#DC2626]">
                      <XCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Dibatalkan
                      </p>
                      <p className="text-xl font-extrabold text-[#DC2626]">
                        {historySummary.canceledCount}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-xs">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-base font-extrabold text-[#0F3567]">
                        Riwayat Reservasi Saya
                      </h2>
                      <p className="text-xs text-slate-500">
                        Daftar lengkap reservasi poliklinik, nomor antrean, dan status layanan Anda.
                      </p>
                    </div>
                    <Button
                      variant="softBlue"
                      size="sm"
                      icon={RotateCcw}
                      onClick={resetHistoryFilters}
                      className="font-bold"
                    >
                      Reset Filter
                    </Button>
                  </div>

                  <div className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-12">
                    <div className="relative md:col-span-6">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value)
                          setCurrentPage(1)
                        }}
                        placeholder="Cari kode reservasi (#MF-...), dokter, atau poli..."
                        className="w-full rounded-xl border border-transparent bg-[#F4F7FC] py-2.5 pr-3 pl-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0F3567] focus:bg-white focus:outline-none"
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
                        className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3 py-2.5 text-sm font-medium text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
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
                        className="w-full rounded-xl border border-transparent bg-[#F4F7FC] px-3 py-2.5 text-sm font-semibold text-[#0F3567] focus:border-[#0F3567] focus:bg-white focus:outline-none"
                      >
                        <option value="Semua Status">Semua Status</option>
                        <option value="Menunggu">Menunggu</option>
                        <option value="Dikonfirmasi">Dikonfirmasi</option>
                        <option value="Check-In">Check-In</option>
                        <option value="Selesai">Selesai</option>
                        <option value="Dibatalkan">Dibatalkan</option>
                      </select>
                    </div>
                  </div>

                  {historySuccess && (
                    <div className="mb-4 rounded-xl border border-[#D6E4FF] bg-[#EEF3FF] px-4 py-3 text-xs font-bold text-[#0F3567]">
                      {historySuccess}
                    </div>
                  )}

                  {historyError && (
                    <div className="mb-4">
                      <ErrorBanner message={historyError} />
                    </div>
                  )}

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
                        <table className="w-full min-w-[760px] text-left text-sm">
                          <thead>
                            <tr className="bg-[#F4F7FC] text-[10px] font-bold uppercase tracking-wider text-slate-500">
                              <th className="rounded-l-xl px-3.5 py-3">Kode</th>
                              <th className="px-3.5 py-3">Tanggal Kunjungan</th>
                              <th className="px-3.5 py-3">Dokter &amp; Poliklinik</th>
                              <th className="px-3.5 py-3">Antrean</th>
                              <th className="px-3.5 py-3">Jam Praktik</th>
                              <th className="px-3.5 py-3">Status</th>
                              <th className="rounded-r-xl px-3.5 py-3 text-right">Aksi</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {paginatedReservations.map((item) => (
                              <tr key={item.id} className="hover:bg-slate-50/70">
                                <td className="px-3.5 py-3.5 text-xs font-extrabold text-[#0F3567]">
                                  {item.bookingCode}
                                </td>
                                <td className="px-3.5 py-3.5 text-xs font-semibold text-slate-700">
                                  {formatDate(item.date)}
                                </td>
                                <td className="px-3.5 py-3.5">
                                  <p className="text-xs font-bold text-[#0F3567]">
                                    {item.doctorName}
                                  </p>
                                  <p className="text-[11px] text-slate-500">{item.clinicName}</p>
                                </td>
                                <td className="px-3.5 py-3.5">
                                  <span className="inline-flex rounded-lg bg-[#EEF3FF] px-2.5 py-1 text-xs font-extrabold text-[#0F3567]">
                                    {item.queueNumber}
                                  </span>
                                </td>
                                <td className="px-3.5 py-3.5 text-xs text-slate-600">
                                  {item.timeSlot || item.sessionLabel}
                                </td>
                                <td className="px-3.5 py-3.5">
                                  <Badge status={item.status} dot>
                                    {item.status}
                                  </Badge>
                                </td>
                                <td className="px-3.5 py-3.5 text-right">
                                  <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                                    <Button
                                      variant="softBlue"
                                      size="sm"
                                      onClick={() => setSelectedTicket(item)}
                                      className="font-bold"
                                    >
                                      Lihat Tiket
                                    </Button>
                                    {canCancelReservation(item) && (
                                      <Button
                                        variant="softRose"
                                        size="sm"
                                        loading={cancellingId === item.id}
                                        disabled={cancellingId !== null && cancellingId !== item.id}
                                        onClick={() => setCancelTarget(item)}
                                        className="font-bold"
                                      >
                                        Batalkan
                                      </Button>
                                    )}
                                  </div>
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
                        itemLabel="riwayat reservasi"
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

        <ConfirmDialog
          open={Boolean(cancelTarget)}
          onClose={() => {
            if (cancellingId === null) setCancelTarget(null)
          }}
          onConfirm={handleConfirmCancel}
          title="Batalkan Reservasi"
          message={
            cancelTarget
              ? `Apakah Anda yakin ingin membatalkan reservasi ${cancelTarget.bookingCode} (${cancelTarget.clinicName} — ${cancelTarget.doctorName} pada ${formatDate(cancelTarget.date)})?`
              : ''
          }
          confirmLabel="Ya, Batalkan"
          cancelLabel="Kembali"
          loading={cancellingId !== null}
          variant="danger"
        />
      </div>
    </div>
  )
}

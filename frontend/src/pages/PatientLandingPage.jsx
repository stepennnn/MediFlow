import { useEffect } from 'react'
import {
  Activity,
  ArrowRight,
  Baby,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FlaskConical,
  MapPin,
  MessageCircle,
  PhoneCall,
  QrCode,
  RefreshCw,
  Search,
  Smile,
  Stethoscope,
  Ticket,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import landingHeroImg from '../assets/patient/landing/landing page section-1.png'
import landingClinicImg from '../assets/patient/landing/landing page section-2.png'
import landingStepsImg from '../assets/patient/landing/landing page section-3.png'
import landingWaitingRoomImg from '../assets/patient/landing/landing page section-4.png'
import { Button } from '../components/common/Button'
import { usePatientAuth } from '../context/usePatientAuth'

const LANDING_CLINICS = [
  {
    id: 'POLI-UMUM',
    name: 'Poli Umum',
    desc: 'Pemeriksaan fisik dasar, konsultasi keluhan rutin, dan rujukan spesifik.',
    icon: Stethoscope,
    iconBox: 'bg-[#EBF2FF] text-[#1D5FAD]',
    hours: 'Buka 08:00 - 21:00',
  },
  {
    id: 'POLI-GIGI',
    name: 'Poli Gigi',
    desc: 'Perawatan gigi estetik, penambalan, scaling karang gigi, dan bedah mulut minor.',
    icon: Smile,
    iconBox: 'bg-[#EBF2FF] text-[#1D5FAD]',
    hours: 'Buka 09:00 - 18:00',
  },
  {
    id: 'POLI-ANAK',
    name: 'Poli Anak',
    desc: 'Pemantauan tumbuh kembang, imunisasi berkala, dan penanganan pediatrik terpadu.',
    icon: Baby,
    iconBox: 'bg-[#FDE68A] text-[#78350F]',
    hours: 'Buka 08:30 - 16:30',
  },
  {
    id: 'POLI-PD',
    name: 'Poli Penyakit Dalam',
    desc: 'Diagnosis komprehensif organ dalam, metabolik, hipertensi, dan manajemen diabetes.',
    icon: Activity,
    iconBox: 'bg-[#EBF2FF] text-[#1D5FAD]',
    hours: 'Buka 10:00 - 20:00',
  },
]

const SELF_SERVICE_STEPS = [
  {
    number: '1',
    title: 'Pilih Poliklinik & Jadwal Praktik',
    desc: 'Telusuri dokter spesialis yang bertugas hari ini atau pesan slot kedatangan hingga 7 hari ke depan secara transparan.',
  },
  {
    number: '2',
    title: 'Dapatkan E-Tiket & Estimasi Jam Dilayani',
    desc: 'Sistem otomatis mengalokasikan nomor antrean unik beserta barcode check-in dan perkiraan waktu giliran konsultasi dokter.',
  },
  {
    number: '3',
    title: 'Datang Tepat Waktu & Langsung Masuk Ruang Periksa',
    desc: 'Cukup pindai kode QR di loket mandiri kedatangan. Anda akan langsung diarahkan menuju ruang konsultasi dokter tanpa antre ulang.',
  },
]

const TRANSPARENCY_FEATURES = [
  {
    title: 'Estimasi Waktu Dinamis',
    desc: 'Kalkulasi durasi disesuaikan otomatis dengan rerata durasi diagnosa dokter pada sesi berjalan.',
    icon: Clock,
  },
  {
    title: 'Peringatan WhatsApp & SMS',
    desc: 'Notifikasi otomatis terkirim saat antrean Anda tersisa 3 pasien di depan.',
    icon: Bell,
  },
  {
    title: 'Pembaruan Tanpa Refresh',
    desc: 'Data terhubung lewat websocket klinik sehingga nomor panggilan berganti seketika.',
    icon: RefreshCw,
  },
  {
    title: 'Cek Cepat Berbasis Kode',
    desc: 'Cukup ketikkan 6 karakter kode tiket Anda tanpa perlu login ke sistem.',
    icon: QrCode,
  },
]

export function PatientLandingPage() {
  const { hash } = useLocation()
  const navigate = useNavigate()
  const { isPatientAuthenticated } = usePatientAuth()

  const navigateWithPatientAuth = (targetPath) => {
    if (isPatientAuthenticated) {
      navigate(targetPath)
      return
    }
    navigate(`/login?returnUrl=${encodeURIComponent(targetPath)}`, {
      state: {
        returnUrl: targetPath,
        authNotice: 'Silakan masuk terlebih dahulu untuk melanjutkan ke halaman yang Anda pilih.',
      },
    })
  }

  useEffect(() => {
    if (hash === '#layanan') {
      const target = document.getElementById('layanan')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [hash])

  return (
    <div className="bg-white">
      <section className="w-full bg-gradient-to-br from-[#0B2C5A] via-[#0F3567] to-[#092347] text-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-blue-100">
              <span className="h-2 w-2 rounded-full bg-[#FDE047]" />
              SISTEM ANTREAN CERDAS &amp; TERINTEGRASI
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Antrean Lebih Mudah, Pelayanan Lebih Teratur.
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-relaxed text-blue-100/85 sm:text-base">
              Nikmati kemudahan reservasi tiket poliklinik dan pantau nomor antrean langsung secara
              real-time dari ponsel Anda. Tanpa cemas menunggu berjam-jam di ruang tunggu klinik.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                icon={CalendarCheck}
                onClick={() => navigateWithPatientAuth('/reservasi')}
                className="bg-[#FDE047] font-extrabold text-[#0B2C5A] hover:bg-[#FACC15]"
              >
                Buat Reservasi Sekarang
              </Button>
              <Button
                variant="ghost"
                size="lg"
                icon={Ticket}
                onClick={() => navigateWithPatientAuth('/antrean')}
                className="border border-white/20 bg-white/10 font-bold text-white hover:bg-white/20"
              >
                Cek Nomor Antrean
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-8 border-t border-white/10 pt-6">
              <div>
                <p className="text-2xl font-extrabold text-[#FDE047] sm:text-3xl">98.4%</p>
                <p className="mt-0.5 text-xs font-medium text-blue-200">Ketepatan Jadwal</p>
              </div>
              <div className="h-9 w-px bg-white/15" />
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">&lt; 15 Mnt</p>
                <p className="mt-0.5 text-xs font-medium text-blue-200">Rata-rata Waktu Tunggu</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-white/8 p-3.5 shadow-2xl backdrop-blur-xs">
              <div className="overflow-hidden rounded-2xl bg-white">
                <img
                  src={landingHeroImg}
                  alt="Ilustrasi konsultasi dokter dan pasien MediFlow"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="layanan" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#F4F7FC] p-4 sm:p-5">
              <div className="overflow-hidden rounded-2xl bg-white shadow-2xs">
                <img
                  src={landingClinicImg}
                  alt="Ilustrasi klinik dan resepsionis MediFlow"
                  className="h-auto w-full object-cover"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3.5 shadow-xs">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#EEF3FF] text-[#0F3567]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-[#0F3567]">18+ Dokter Spesialis</p>
                    <p className="text-[11px] text-slate-500">Tersertifikasi &amp; Siap Melayani</p>
                  </div>
                </div>
                <span className="rounded-full bg-[#EBF2FF] px-2.5 py-1 text-[10px] font-bold text-[#1D5FAD]">
                  Aktif Hari Ini
                </span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D5FAD]">
              Pilihan Poliklinik
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F3567] sm:text-3xl">
              Temukan Layanan Kesehatan yang Anda Butuhkan
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
              MediFlow menghadirkan unit poliklinik terpadu dengan antrean kuota terukur. Pilih
              poliklinik yang sesuai dan amankan slot waktu pemeriksaan Anda.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {LANDING_CLINICS.map((clinic) => {
                const Icon = clinic.icon
                return (
                  <button
                    key={clinic.id}
                    type="button"
                    onClick={() => navigateWithPatientAuth(`/reservasi?poli=${clinic.id}`)}
                    className="group flex flex-col justify-between rounded-2xl bg-[#F4F7FC] p-5 text-left transition-all hover:-translate-y-0.5 hover:bg-[#EEF3FF]"
                  >
                    <div>
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl ${clinic.iconBox}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-3.5 text-base font-extrabold text-[#0F3567]">
                        {clinic.name}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-500">{clinic.desc}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between pt-2">
                      <span className="text-[11px] font-bold text-[#1D5FAD]">{clinic.hours}</span>
                      <ArrowRight className="h-4 w-4 text-[#1D5FAD] transition-transform group-hover:translate-x-0.5" />
                    </div>
                  </button>
                )
              })}
            </div>

            <button
              type="button"
              onClick={() => navigateWithPatientAuth('/reservasi')}
              className="mt-4 flex w-full flex-col items-start justify-between gap-4 rounded-2xl bg-[#F4F7FC] p-5 text-left transition-colors hover:bg-[#EEF3FF] sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EBF2FF] text-[#1D5FAD]">
                  <FlaskConical className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#0F3567]">
                    Laboratorium &amp; Diagnostik Cepat
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Pemeriksaan darah lengkap, tes urin, dan rapid panel dengan hasil digital siap
                    unduh dalam 45 menit.
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-lg bg-[#0B2C5A] px-3.5 py-2 text-xs font-bold text-white">
                Tersedia Walk-in
              </span>
            </button>
          </div>
        </div>
      </section>

      <section className="w-full bg-gradient-to-br from-[#0B2C5A] via-[#0F3567] to-[#092347] py-16 text-white lg:py-20">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-md rounded-3xl border border-white/15 bg-white/8 p-3.5 shadow-2xl">
              <div className="overflow-hidden rounded-2xl">
                <img
                  src={landingStepsImg}
                  alt="Ilustrasi e-tiket antrean digital MediFlow"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-blue-200">
              Alur Pasien Mandiri
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Reservasi Kapan Saja, Tanpa Antre Panjang
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-blue-100/80 sm:text-sm">
              Proses pendaftaran dirancang seringkas mungkin. Cukup 3 langkah dari genggaman ponsel
              Anda sebelum melangkah menuju klinik.
            </p>

            <div className="mt-6 space-y-3.5">
              {SELF_SERVICE_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex items-start gap-4 rounded-2xl border border-white/10 bg-white/8 p-4"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FDE047] text-xs font-extrabold text-[#0B2C5A]">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-blue-100/80">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <Link to="/register">
                <Button
                  size="lg"
                  iconRight={ArrowRight}
                  className="bg-[#FDE047] font-extrabold text-[#0B2C5A] hover:bg-[#FACC15]"
                >
                  Daftar Sebagai Pasien Baru
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1D5FAD]">
              Transparansi Operasional
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#0F3567] sm:text-3xl">
              Pantau Antrean dengan Lebih Praktis
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
              Tinggalkan ruang tunggu yang sesak. Melalui pelacak antrean daring MediFlow, Anda
              dapat memantau pergerakan giliran secara langsung dari kafe terdekat atau dalam
              perjalanan.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {TRANSPARENCY_FEATURES.map((feat) => {
                const Icon = feat.icon
                return (
                  <div key={feat.title} className="rounded-2xl bg-[#F4F7FC] p-4">
                    <div className="flex items-center gap-2 text-[#0F3567]">
                      <Icon className="h-4 w-4 text-[#1D5FAD]" />
                      <h3 className="text-xs font-extrabold">{feat.title}</h3>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500">{feat.desc}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-6">
              <Button
                variant="primary"
                size="md"
                icon={Search}
                onClick={() => navigateWithPatientAuth('/antrean')}
                className="font-bold"
              >
                Buka Pelacak Antrean Publik
              </Button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl bg-[#F4F7FC] p-5">
              <div className="rounded-2xl bg-[#0B2C5A] p-5 text-white shadow-md">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider">
                  <span className="text-blue-200">Layar Panggilan Poli</span>
                  <span className="inline-flex items-center gap-1.5 text-[#FDE047]">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#FDE047]" />
                    LIVE DISPLAY
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-white/10 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Poli Umum 01
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-[#FDE047]">A-024</p>
                    <p className="mt-1 text-[10px] text-blue-200">Sedang Diperiksa</p>
                  </div>
                  <div className="rounded-xl bg-white/10 p-4 text-center">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Poli Gigi 02
                    </p>
                    <p className="mt-1 text-3xl font-extrabold text-white">B-011</p>
                    <p className="mt-1 text-[10px] text-blue-200">Memasuki Ruangan</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-xs">
                <img
                  src={landingWaitingRoomImg}
                  alt="Ilustrasi ruang tunggu dan layar panggilan poliklinik MediFlow"
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full bg-[#0B2C5A] py-14">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="rounded-3xl bg-[#072044] px-6 py-12 text-center text-white shadow-xl sm:px-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDE047] text-[#0B2C5A]">
              <CalendarCheck className="h-6 w-6" />
            </div>

            <h2 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-4xl">
              Mulai Reservasi Klinik Anda Hari Ini
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-xs leading-relaxed text-blue-100/80 sm:text-sm">
              Rasakan pengalaman pelayanan kesehatan modern tanpa kelelahan mengantre fisik. Amankan
              tiket antrean dokter Anda sekarang juga.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link to="/register">
                <Button
                  size="lg"
                  icon={CheckCircle2}
                  className="bg-[#FDE047] font-extrabold text-[#0B2C5A] hover:bg-[#FACC15]"
                >
                  Daftar Sekarang
                </Button>
              </Link>
              <a href="https://wa.me/628132018560" target="_blank" rel="noreferrer">
                <Button
                  variant="ghost"
                  size="lg"
                  icon={MessageCircle}
                  className="border border-white/15 bg-white/10 font-bold text-white hover:bg-white/20"
                >
                  Hubungi WhatsApp Helpdesk
                </Button>
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[11px] text-blue-200/80">
              <a
                href="https://wa.me/628132018560"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-white hover:underline"
              >
                <MessageCircle className="h-3.5 w-3.5 text-[#FDE047]" />
                WhatsApp Helpdesk: +628132018560
              </a>
              <span className="inline-flex items-center gap-1.5">
                <PhoneCall className="h-3.5 w-3.5 text-[#FDE047]" />
                Emergency 24 Jam: 1500-119
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-[#FDE047]" />
                Senin - Minggu: 07:00 - 22:00 WIB
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#FDE047]" />
                Pusat Kesehatan MediFlow Tower A
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

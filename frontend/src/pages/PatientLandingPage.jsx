import { useEffect } from 'react'
import {
  ArrowRight,
  Baby,
  Bell,
  CalendarCheck,
  Clock,
  FlaskConical,
  HeartPulse,
  MapPin,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  Search,
  ShieldCheck,
  Smile,
  Stethoscope,
  Ticket,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '../components/common/Button'

const LANDING_CLINICS = [
  {
    id: 'POLI-UMUM',
    name: 'Poli Umum',
    desc: 'Pemeriksaan kesehatan umum, konsultasi keluhan akut, dan surat sehat.',
    icon: Stethoscope,
    quotaLabel: 'Kuota Harian 40 Pasien',
  },
  {
    id: 'POLI-GIGI',
    name: 'Poli Gigi',
    desc: 'Perawatan gigi, pembersihan karang, tambal gigi, dan konsultasi ortodonti.',
    icon: Smile,
    quotaLabel: 'Kuota Harian 20 Pasien',
  },
  {
    id: 'POLI-ANAK',
    name: 'Poli Anak',
    desc: 'Tumbuh kembang anak, imunisasi dasar & lanjutan, serta konsultasi pediatri.',
    icon: Baby,
    quotaLabel: 'Kuota Harian 25 Pasien',
  },
  {
    id: 'POLI-PD',
    name: 'Poli Penyakit Dalam',
    desc: 'Konsultasi spesialis penyakit kronis, metabolik, hipertensi, dan kontrol rutin.',
    icon: HeartPulse,
    quotaLabel: 'Kuota Harian 20 Pasien',
  },
]

const SELF_SERVICE_STEPS = [
  {
    number: '1',
    title: 'Pilih Poliklinik & Jadwal Praktik',
    desc: 'Tentukan layanan poliklinik, dokter spesialis pilihan, dan sesi waktu kunjungan yang tersedia.',
  },
  {
    number: '2',
    title: 'Dapatkan E-Tiket & Estimasi Jam Dilayani',
    desc: 'Sistem langsung menerbitkan kode booking digital beserta perkiraan nomor antrean Anda.',
  },
  {
    number: '3',
    title: 'Datang Tepat Waktu & Langsung Masuk Ruang Periksa',
    desc: 'Pindai QR Code di kiosk check-in klinik 15 menit sebelum giliran tanpa antre panjang.',
  },
]

const TRANSPARENCY_FEATURES = [
  {
    title: 'Estimasi Waktu Dinamis',
    desc: 'Perhitungan otomatis menyesuaikan kecepatan pelayanan dokter di poli terkait.',
    icon: Clock,
  },
  {
    title: 'Peringatan WhatsApp & SMS',
    desc: 'Notifikasi pengingat dikirim saat nomor antrean mendekati giliran Anda.',
    icon: Bell,
  },
  {
    title: 'Pembaruan Tanpa Refresh',
    desc: 'Status panggilan antrean diperbarui secara real-time di portal pasien.',
    icon: RefreshCw,
  },
  {
    title: 'Cek Cepat Berbasis Kode',
    desc: 'Cukup masukkan kode booking seperti #MF-992014 tanpa perlu login.',
    icon: Search,
  },
]

export function PatientLandingPage() {
  const { hash } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (hash === '#layanan') {
      const target = document.getElementById('layanan')
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' })
      }
    }
  }, [hash])

  return (
    <div className="bg-[#F4F7FB]">
      <section className="flex min-h-[calc(100vh-65px)] w-full items-center bg-[#103766]">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-6 py-10 lg:grid-cols-12 lg:px-10 xl:px-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold tracking-wide text-white">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              SISTEM ANTREAN CERDAS &amp; TERINTEGRASI
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Antrean Lebih Mudah, Pelayanan Lebih Teratur.
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200">
              Pesan jadwal konsultasi dokter poliklinik dari rumah, dapatkan nomor antrean
              digital secara instan, dan pantau panggilan poli secara real-time tanpa menunggu
              lama di ruang tunggu klinik.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link to="/reservasi">
                <Button
                  variant="gold"
                  size="lg"
                  icon={CalendarCheck}
                  className="bg-amber-400 font-extrabold text-[#091e3a] hover:bg-amber-300"
                >
                  Buat Reservasi Sekarang
                </Button>
              </Link>
              <Link to="/antrean">
                <Button
                  variant="ghost"
                  size="lg"
                  icon={Search}
                  className="border border-white/25 bg-white/10 font-bold text-white hover:bg-white/20"
                >
                  Cek Nomor Antrean
                </Button>
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-2 gap-6 border-t border-white/15 pt-6">
              <div>
                <p className="text-3xl font-extrabold text-amber-400">98.4%</p>
                <p className="mt-0.5 text-xs font-bold text-slate-300">Ketepatan Jadwal</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-white">&lt; 15 Mnt</p>
                <p className="mt-0.5 text-xs font-bold text-slate-300">Rata-rata Waktu Tunggu</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl border border-white/15 bg-white p-6 shadow-xl lg:p-8">
              <div className="rounded-2xl bg-gradient-to-br from-[#103766] to-[#0c2b52] p-6 text-white shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                      Antrean Digital Aktif
                    </p>
                    <p className="mt-1 text-xl font-extrabold">Poli Penyakit Dalam</p>
                  </div>
                  <span className="rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold text-slate-950">
                    Live Update
                  </span>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 rounded-xl bg-white/10 p-4 text-center">
                  <div>
                    <p className="text-xs font-semibold text-blue-200">Dipanggil</p>
                    <p className="mt-1 text-2xl font-extrabold text-amber-300">A-012</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-200">Giliran Anda</p>
                    <p className="mt-1 text-2xl font-extrabold text-white">A-014</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-blue-200">Estimasi</p>
                    <p className="mt-1 text-2xl font-extrabold text-emerald-300">12 Mnt</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-[#F4F7FB] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#103766]/10 text-[#103766]">
                    <Stethoscope className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Dokter Terjadwal</p>
                    <p className="text-xs text-slate-500">Kuota terpantau langsung</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-[#F4F7FB] p-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">Check-In Kiosk</p>
                    <p className="text-xs text-slate-500">Pindai QR tanpa antre</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="layanan" className="w-full px-6 py-16 lg:px-10 xl:px-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Pilihan Poliklinik
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-[#103766] sm:text-3xl">
              Temukan Layanan Kesehatan yang Anda Butuhkan
            </h2>
          </div>
          <Link
            to="/dokter"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#103766] hover:text-blue-700"
          >
            Lihat Direktori Dokter
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-gradient-to-br from-[#103766] to-[#0c2b52] p-6 text-white shadow-sm lg:col-span-4">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-400 text-[#103766]">
                <Stethoscope className="h-6 w-6" />
              </div>
              <p className="mt-5 text-3xl font-extrabold text-amber-300">18+ Dokter Spesialis</p>
              <p className="mt-1 text-sm font-bold text-white">
                Tersertifikasi &amp; Siap Melayani
              </p>
              <p className="mt-3 text-xs leading-relaxed text-blue-100">
                Didukung tenaga medis berpengalaman dan fasilitas pemeriksaan modern untuk
                pelayanan rawat jalan yang nyaman.
              </p>
            </div>
            <Link to="/dokter" className="mt-6 block">
              <Button variant="gold" size="sm" className="w-full font-extrabold">
                Cari Dokter &amp; Jadwal
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            {LANDING_CLINICS.map((clinic) => {
              const Icon = clinic.icon
              return (
                <button
                  key={clinic.id}
                  type="button"
                  onClick={() => navigate(`/reservasi?poli=${clinic.id}`)}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-[#103766]/40 hover:shadow-md"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F4F7FB] text-[#103766] transition-colors group-hover:bg-[#103766] group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-[#103766]">
                        {clinic.quotaLabel}
                      </span>
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-[#103766]">{clinic.name}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{clinic.desc}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-600 group-hover:text-[#103766]">
                    Reservasi Poli Ini
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/reservasi')}
          className="mt-5 flex w-full flex-col items-start justify-between gap-4 rounded-2xl border border-blue-200 bg-white p-5 text-left shadow-xs transition-all hover:border-[#103766]/40 sm:flex-row sm:items-center"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#103766]">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-[#103766]">
                  Laboratorium &amp; Diagnostik Cepat
                </h3>
                <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                  Tersedia Walk-in
                </span>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                Pemeriksaan darah lengkap, urin, kolesterol, dan penunjang medis dengan hasil cepat.
              </p>
            </div>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-bold text-[#103766]">
            Buat Reservasi
            <ArrowRight className="h-4 w-4" />
          </span>
        </button>
      </section>

      <section className="w-full bg-gradient-to-br from-[#103766] via-[#0c2b52] to-[#091e3a] py-16 text-white">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-6 lg:grid-cols-12 lg:px-10 xl:px-12">
          <div className="lg:col-span-5">
            <div className="mx-auto max-w-sm rounded-[2rem] border-4 border-white/20 bg-[#091e3a] p-5 shadow-2xl">
              <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-white/20" />
              <div className="rounded-2xl bg-white p-5 text-slate-900">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-[#103766]">MEDIFLOW E-TIKET</span>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                    Terkonfirmasi
                  </span>
                </div>
                <p className="mt-4 text-center text-xs font-bold text-slate-500">Nomor Antrean</p>
                <p className="text-center text-4xl font-extrabold text-[#103766]">A-014</p>
                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3 text-xs">
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Poliklinik</span>
                    <span className="font-bold text-slate-800">Penyakit Dalam</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-slate-500">Estimasi</span>
                    <span className="font-bold text-emerald-700">09:30 WIB</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Alur Pasien Mandiri
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">
              Reservasi Kapan Saja, Tanpa Antre Panjang
            </h2>

            <div className="mt-6 space-y-4">
              {SELF_SERVICE_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex items-start gap-4 rounded-2xl border border-white/15 bg-white/8 p-4"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-sm font-extrabold text-[#091e3a]">
                    {step.number}
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-blue-100">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <Link to="/register">
                <Button variant="gold" size="lg" className="font-extrabold">
                  Daftar Sebagai Pasien Baru
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full px-6 py-16 lg:px-10 xl:px-12">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-600">
              Transparansi Operasional
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold text-[#103766] sm:text-3xl">
              Pantau Antrean dengan Lebih Praktis
            </h2>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {TRANSPARENCY_FEATURES.map((feat) => {
                const Icon = feat.icon
                return (
                  <div
                    key={feat.title}
                    className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#103766]">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-3 text-base font-bold text-[#103766]">{feat.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{feat.desc}</p>
                  </div>
                )
              })}
            </div>

            <div className="mt-6">
              <Link to="/antrean">
                <Button variant="primary" size="lg" icon={Ticket} className="font-bold">
                  Buka Pelacak Antrean Publik
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-md">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#103766]">
                  Preview Layar Panggilan Poli
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                  Real-time
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-between rounded-2xl bg-[#103766] px-5 py-4 text-white">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-200">
                      POLI UMUM 01
                    </p>
                    <p className="text-xs text-blue-100">Ruang 101 • dr. Hendra Wijaya</p>
                  </div>
                  <span className="text-2xl font-extrabold text-amber-300">A-024</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-[#F4F7FB] px-5 py-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      POLI GIGI 02
                    </p>
                    <p className="text-xs text-slate-600">Ruang 104 • drg. Nadia Larasati</p>
                  </div>
                  <span className="text-2xl font-extrabold text-[#103766]">B-011</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full px-6 pb-14 lg:px-10 xl:px-12">
        <div className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#103766] via-[#0c2b52] to-[#174985] p-8 text-white shadow-lg sm:p-10">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl font-extrabold sm:text-3xl">
                Mulai Reservasi Klinik Anda Hari Ini
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-blue-100">
                Daftarkan akun pasien Anda atau hubungi layanan bantuan WhatsApp klinik untuk
                konsultasi jadwal poliklinik.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/register">
                  <Button variant="gold" size="lg" className="font-extrabold">
                    Daftar Sekarang
                  </Button>
                </Link>
                <a
                  href="https://wa.me/6281123456789"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="secondary" size="lg" icon={MessageCircle} className="font-bold">
                    Hubungi WhatsApp Helpdesk
                  </Button>
                </a>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-white/15 bg-white/10 p-5 text-xs lg:col-span-5">
              <div className="flex items-center gap-3">
                <PhoneCall className="h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-bold text-white">Emergency 24 Jam</p>
                  <p className="text-blue-100">Hotline Gawat Darurat: 1500-119</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-bold text-white">Jam Operasional Poliklinik</p>
                  <p className="text-blue-100">Setiap Hari: 07:30 - 22:00 WIB</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 shrink-0 text-amber-300" />
                <div>
                  <p className="font-bold text-white">Lokasi Klinik</p>
                  <p className="text-blue-100">Gedung Pusat Kesehatan MediFlow, Lt. 1–3</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

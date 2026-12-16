# Hasil Pengujian End-to-End — Tahap 4

**Lingkungan:** Docker lokal, frontend Nginx `http://localhost:8080`, API Laravel melalui `/api`, MySQL pada named volume lokal.
**Tanggal aplikasi:** 16 Desember 2026 (Asia/Jakarta).
**Jenis hasil:** Pengujian browser dan lintas portal yang dijalankan pada lingkungan lokal, dilengkapi suite feature Laravel. Bukan sertifikasi produksi.

## Ringkasan hasil

- Backend feature tests: **37 lulus, 425 assertions**.
- Frontend: `npm run lint` dan `npm run build` **lulus**.
- Pengujian browser membuktikan halaman guest, pendaftaran/login pasien, pengalihan balik ke tujuan, direktori klinik/dokter, reservasi, tiket, riwayat, pembatalan, profil, dashboard/laporan staf, dan logout pasien.
- Alur lintas portal satu reservasi berjalan sampai selesai: pasien membuat reservasi; staf melihatnya; staf check-in; pasien membaca status terbaru; antrean dipanggil dan diselesaikan; tiket pasien dan laporan menunjukkan status selesai.
- Akses API tanpa token ditolak **401**; token pasien ke endpoint staf ditolak **403**; token staf ke endpoint pasien ditolak **403**.
- Lookup antrean publik memasker nama pasien dan tidak mengirim MRN (`null`).
- Test booking tambahan yang dibatalkan mengembalikan kuota jadwal dari **1 ke 0**. Baris pasien, reservasi, dan jadwal sementara E2E telah dibersihkan. Data demo dan volume database tidak dihapus.

## Catatan temuan dan perbaikan

Pengujian guest membuka `/reservasi` secara langsung menemukan bahwa landing page mengarahkan pengguna yang belum login, tetapi route halaman reservasi sendiri belum menjaga akses. Route-level redirect ditambahkan pada [PatientReservationPage.jsx](MediFlow/frontend/src/pages/PatientReservationPage.jsx): guest diarahkan ke login dengan `returnUrl` aman, lalu setelah login kembali ke `/reservasi`. Lint, build, dan pengujian browser ulang berhasil.

Jadwal seeder yang tersedia bertanggal 14–15 Desember, sehingga sudah kedaluwarsa pada tanggal pengujian. Untuk menguji tanggal kunjungan hari ini, petugas membuat jadwal sementara lewat UI; jadwal dan data uji terkait kemudian dibersihkan.

## Matriks yang diuji

| Area | Hasil pengujian lingkungan terintegrasi |
|---|---|
| Landing guest dan status “Belum Login” | Berhasil melalui browser. |
| Reservasi guest dan kembali ke tujuan setelah login | CTA guest dan akses langsung ke `/reservasi` menuju login; login pasien mengembalikan browser ke `/reservasi`. Route guard ditambahkan sebagai tindak lanjut temuan. |
| Antrean publik | Route publik tersedia tanpa token; lookup booking memasker nama dan tidak mengekspos MRN. Aturan ini sesuai desain antrean publik. |
| Registrasi, login, dan logout pasien | Berhasil melalui browser dengan akun pasien uji sementara; logout mengembalikan status guest. |
| Profil pasien | Halaman tampil dan perubahan nomor telepon berhasil disimpan melalui UI; nilai dikembalikan ke nilai semula sesudah pengujian. Password change dan validasi diuji pada feature tests, bukan browser. |
| Klinik/dokter/jadwal pasien | API backend nyata menampilkan 6 klinik dan 8 dokter; direktori menampilkan dokter. Jadwal hari ini dibuat oleh staf dan dipilih pada alur reservasi. |
| Reservasi, tiket, dan riwayat pasien | Reservasi berhasil melalui UI, muncul di tiket dan riwayat pasien serta daftar reservasi staf. |
| Pembatalan dan kuota | Pembatalan melalui UI mengubah status ke Dibatalkan; pembatalan melalui API pada reservasi uji kedua memulihkan kuota dari 1 menjadi 0. Feature tests juga menolak pembatalan ganda/reservasi selesai dan menguji overbooking. |
| Portal staf | Login staf dan dashboard berhasil. Jadwal dibuat melalui UI; daftar reservasi menampilkan data pasien uji. Halaman antrean dan laporan terbuka serta menunjukkan hasil sesuai data aktual. |
| Check-in, panggilan, penyelesaian, sinkronisasi | Staf check-in melalui endpoint API; tiket pasien mengambil status `checked_in`. Endpoint antrean memanggil lalu menyelesaikan reservasi; tiket pasien berubah menjadi `completed`. Laporan 7 hari, 30 hari, dan bulanan masing-masing mencakup kunjungan selesai. |
| Batas tanggal operasional | Check-in reservasi masa depan ditolak dengan HTTP 409. Feature tests memeriksa reservasi masa lampau dan tanggal operasional antrean. |
| Keamanan lintas peran | API terlindungi menolak tanpa token (401); akses silang pasien/staf ditolak (403). Feature tests juga mencakup pembatalan milik pasien lain, integritas dokter/klinik/jadwal, kuota, status, dan masking data publik. |
| CRUD/filter klinik dan dokter | Dicakup feature tests backend; CRUD/filter penuh belum dijalankan lewat browser pada sesi ini. Pembuatan jadwal staf benar-benar dijalankan melalui browser. |

## Batas pengujian

Tidak semua kombinasi alur pada daftar permintaan dieksekusi dengan klik browser. CRUD klinik/dokter, filter/paginasi seluruh tabel, ekspor laporan, ubah password melalui UI, dan seluruh skenario negatif integritas data bergantung pada hasil feature tests yang terisolasi. Alur lintas portal positif diuji pada Docker nyata, tetapi tindakan check-in/panggil/selesai dilakukan melalui API yang sama dengan yang dipakai portal, bukan dengan klik tombol operasional UI untuk setiap transisi.

Data akun dan jadwal demo bawaan masih memakai tanggal/credential contoh; jangan gunakan data atau password demo di luar lingkungan evaluasi lokal. Rahasia Compose berada di `.env` lokal yang diabaikan Git.

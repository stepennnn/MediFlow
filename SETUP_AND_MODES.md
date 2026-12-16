# Panduan Setup & Mode Operasi MediFlow

## Prasyarat Sistem

- **PHP**: `^8.3` (ekstensi `pdo_mysql`, `pdo_sqlite`, `mbstring`, `openssl`)
- **Composer**: `^2.x`
- **Laravel**: `^13.17`
- **Database**: MySQL `8.4+` (atau SQLite untuk PHPUnit)
- **Node.js**: `^20.x` / `^22.x` dan **npm** `^10.x`
- **Frontend**: React `19` + Vite `8`

## Konfigurasi Awal

### 1. Backend (`backend/`)
1. Salin `backend/.env.example` menjadi `backend/.env`.
2. Jalankan:
   ```bash
   cd backend
   composer install
   php artisan key:generate
   php artisan migrate
   ```
3. Untuk mengisi data contoh pada environment `local` / `demo`:
   ```bash
   php artisan db:seed
   ```
   > **Catatan Keamanan:** Pada `APP_ENV=production`, `UserSeeder` **tidak** akan membuat akun demo secara otomatis.

### 2. Frontend (`frontend/`)
1. Salin `frontend/.env.example` menjadi `frontend/.env`.
2. Jalankan:
   ```bash
   cd frontend
   npm install
   ```

## Mode Operasi

### A. Mode Development API (Default)
- `frontend/.env`:
  ```env
  VITE_USE_MOCK=false
  VITE_API_BASE_URL=http://127.0.0.1:8000/api
  ```
- Jalankan backend (`php artisan serve`) dan frontend (`npm run dev`).
- Jika `VITE_USE_MOCK` tidak diisi, frontend tetap menggunakan **mode API nyata** (`USE_MOCK = false`) agar tidak diam-diam memakai mock.

### B. Mode Mock (Simulasi UI Tanpa Backend)
- `frontend/.env`:
  ```env
  VITE_USE_MOCK=true
  ```
- Hanya digunakan untuk demo UI offline atau pengembangan tampilan.

### C. Mode Demo / Integrasi
- Backend: `APP_ENV=local` atau `APP_ENV=staging` (atau `SEED_DEMO_ACCOUNTS=true` jika perlu akun contoh), `APP_TIMEZONE=Asia/Jakarta`, database MySQL terkonfigurasi.
- Frontend: `VITE_USE_MOCK=false`, `VITE_API_BASE_URL=<URL API demo>`, lalu jalankan `npm run build`.

### D. Mode Production
- Backend:
  - `APP_ENV=production`
  - `APP_DEBUG=false`
  - `APP_KEY` terisi unik (jangan dibagikan ke Git)
  - `SEED_DEMO_ACCOUNTS=false`
  - Database MySQL production + HTTPS.
- Frontend:
  - `VITE_USE_MOCK=false`
  - `VITE_API_BASE_URL=https://<domain-api>/api`
  - Build dengan `npm run build`.

## Cara Memastikan Frontend Terhubung ke Backend Nyata

1. Buka DevTools → tab **Network** pada browser.
2. Buka halaman Direktori Dokter (`/dokter`) atau Login (`/login`).
3. Pastikan muncul request HTTP ke `<VITE_API_BASE_URL>/public/doctors` atau `/patient/login` dengan respons JSON envelope `{ success, message, data }`.
4. Jika backend dimatikan, frontend akan menampilkan pesan error koneksi (`Tidak dapat terhubung ke server backend (...)`) dan **tidak** diam-diam menampilkan data mock.

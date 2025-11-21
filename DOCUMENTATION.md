# PORTO_PKL - Project Documentation

Ringkasan singkat:
- Nama proyek: `porto_pkl` (workspace)
- Tujuan: aplikasi portofolio / PKL yang terdiri dari backend API berbasis Laravel dan frontend berbasis Next.js (React). Projek menyediakan resource seperti `projects`, `timelines`, `musics`, dan `profile` melalui API.

**Teknologi Utama (Tech Stack)**
- **Backend:** PHP 8.2, Laravel Framework 12
  - Kegunaan: framework PHP lengkap untuk membangun API, routing, migrasi database, model Eloquent, middleware autentikasi, queue, dan testing.
  - Di `backend/composer.json` ada dependensi core `laravel/framework` dan dev tools `pestphp`, `laravel/pint`, dll.
- **Frontend:** Next.js 16 (React 19), TypeScript (opsional dalam proyek), Tailwind CSS
  - Kegunaan: Next.js memberikan SSR/SSG dan routing modern, React 19 sebagai UI library, Tailwind untuk utility-first styling.
  - `frontend/package.json` menunjukkan dependensi `next`, `react`, `react-dom`, `framer-motion`, dan paket `tsparticles` untuk efek partikel.
- **Build tools:** NPM/Yarn/PNPM, Vite (dipakai di backend untuk asset pipeline Laravel)
- **Database & Migrations:** Laravel migrations ada di `backend/database/migrations` (mis. `create_projects_table.php`, `create_profiles_table.php`). Proyek mendukung SQLite untuk pengembangan per konfigurasi composer scripts tetapi dapat dihubungkan ke MySQL/Postgres melalui `.env`.
- **Testing:** Pest / PHPUnit (`backend/composer.json` include `pestphp/pest`)

**Struktur Kode (ringkas)**
- `backend/` : aplikasi Laravel
  - `app/Models/` : model Eloquent (`User.php`, `Project.php`, `Profile.php`, `Music.php`, `Timeline.php`, dll.)
  - `routes/api.php` : titik masuk API — menyediakan route publik dan route yang dilindungi `auth.token`.
  - `database/migrations/` : migrasi skema database.
  - `artisan`, `composer.json` : skrip manajemen backend.
- `frontend/` : aplikasi Next.js
  - `app/` : folder Next app (menggunakan app router)
  - `public/` : aset publik
  - `package.json` : scripts `dev`, `build`, `start`.

**Ringkasan API (dari `backend/routes/api.php`)**
- Public read routes: `GET /projects`, `GET /projects/{id}`, `GET /timelines`, `GET /musics`, `GET /musics/{id}`
- Auth: `POST /login`
- Public profile read: `GET /profile`
- Protected (middleware `auth.token`): `POST /logout`, `GET /me`, CRUD untuk projects, timelines, musics, dan upload endpoint `POST /upload`.

**Cara Menjalankan (pengembangan) — Windows (PowerShell `pwsh`)**

#### Opsi 1: Setup Otomatis (Recommended)
```powershell
# Dari project root, jalankan setup script
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup.ps1

# Kemudian start backend
cd backend
php artisan serve
```

#### Opsi 2: Manual Setup
1. Backend (Laravel)
   ```powershell
   cd backend
   
   # Install dependencies
   composer install
   npm install
   
   # Setup environment
   cp .env.example .env
   php artisan key:generate
   
   # Create SQLite database file
   type nul > database\database.sqlite
   
   # Migrate database
   php artisan migrate --force
   
   # Setup storage
   php artisan storage:link
   
   # Seed database (optional)
   php artisan db:seed
   
   # Run server
   php artisan serve
   ```
   Server akan berjalan di `http://localhost:8000`

2. Frontend (Next.js) - Terminal baru
   ```powershell
   cd frontend
   
   # Install dependencies
   npm install
   
   # Run dev server
   npm run dev
   ```
   Frontend akan berjalan di `http://localhost:3000`

**Test API Connection:**
```powershell
# Buka PowerShell atau browser
curl http://localhost:8000/api/test
# Response: {"message":"API connected!"}
```

Catatan: Jika mendapat error "Network error: Unable to connect to server", baca file `NETWORK_ERROR_FIX.md` untuk troubleshooting detail.

**Testing**
- Backend: `php artisan test` atau `composer test` (Pest terkonfigurasi). Untuk menjalankan hanya backend tests: buka `backend/` dan jalankan `./vendor/bin/pest` atau `php artisan test`.

**Keunggulan dan Mengapa Stack Ini Dipilih**
- Laravel (PHP):
  - Cepat dalam membangun API dan aplikasi server-side dengan fitur lengkap (migrasi, Eloquent ORM, middleware, jobs, queues).
  - Ekosistem kuat (artisan, paket composer, testing dengan Pest), memudahkan pengembangan fitur backend untuk portofolio.
- Next.js (React):
  - Mendukung rendering sisi server (SSR) dan static generation (SSG) yang baik untuk SEO dan performa halaman portofolio.
  - Integrasi mudah dengan React, TypeScript, dan tool modern (Tailwind, framer-motion) untuk animasi/UX halus.
- Tailwind CSS:
  - Utility-first sehingga cepat membangun UI konsisten tanpa menulis banyak CSS kustom.
- Framer Motion & tsparticles:
  - Menyediakan animasi dan efek visual modern yang cocok untuk portofolio menarik.
- TypeScript (jika aktif):
  - Menambah tipe statis untuk mengurangi bug dan meningkatkan DX (developer experience).

**File & Fitur Penting yang Perlu Diperhatikan Pengembang Baru**
- `backend/.env` : konfigurasi environment dan DB
- `backend/database/migrations/` : migrasi untuk struktur `projects`, `profiles`, `api_tokens`, dll.
- `backend/app/Http/Controllers/Api/` : controller API untuk resource utama
- `frontend/app/page.tsx` : entry page Next.js
- `frontend/next.config.ts` : konfigurasi Next (periksa untuk image domains, basePath, dll.)

**Saran Perbaikan / Next Steps**
- Gunakan script setup otomatis (`setup.ps1`) untuk mempermudah installation
- Baca `NETWORK_ERROR_FIX.md` jika mendapat error "Network error: Unable to connect to server"
- Baca `SETUP_FIX.md` untuk troubleshooting detail lainnya
- Tambahkan instruksi deploy (Vercel untuk Next.js, dan hosting untuk Laravel seperti Vapor, Forge, atau containerized Docker)
- Sediakan file `docker-compose.yml` untuk developer yang ingin setup konsisten (PHP-FPM, MySQL, Redis, Node untuk frontend)
- Setup CI (GitHub Actions) untuk menjalankan `composer install`, `npm ci`, dan `php artisan test` pada push/PR

---
**File Dokumentasi Tersedia:**
- `DOCUMENTATION.md` - Overview proyek, tech stack, cara menjalankan
- `NETWORK_ERROR_FIX.md` - Troubleshooting untuk error network/koneksi
- `SETUP_FIX.md` - Panduan setup detail dan troubleshooting
- `setup.ps1` - PowerShell script untuk setup otomatis
- `setup.bat` - Batch script untuk Windows cmd

Dokumentasi dibuat otomatis berdasarkan struktur repo dan file konfigurasi yang ditemukan (`backend/composer.json`, `frontend/package.json`, `backend/routes/api.php`, `backend/app/Models/*`, README masing-masing).

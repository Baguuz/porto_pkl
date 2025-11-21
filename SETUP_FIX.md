# Fix untuk Error "Failed to fetch" dan "Network error: Unable to connect to server"

## Penyebab Error
1. **Backend Laravel tidak berjalan** - API tidak dapat diakses
2. **Database tidak tersambung** - MySQL tidak running atau config salah
3. **Storage symlink belum dibuat** - Upload gambar gagal
4. **CORS belum dikonfigurasi** - (sudah diperbaiki di `backend/config/cors.php`)

---

## Quick Fix - Windows PowerShell

### Step 1: Setup Backend (Terminal 1)

```powershell
cd backend

# 1. Install dependencies
composer install
npm install

# 2. Setup environment
cp .env.example .env
php artisan key:generate

# 3. Pilih salah satu:
# Option A: Jika MySQL running dengan database 'db_porto_pkl':
php artisan migrate:fresh --seed

# Option B: Jika tidak ada MySQL, ganti ke SQLite:
# Edit .env:
#   - Ubah DB_CONNECTION=mysql menjadi DB_CONNECTION=sqlite
#   - Ubah/comment bagian MySQL config
#   - Buat file: touch database/database.sqlite
# Lalu jalankan:
# php artisan migrate:fresh --seed

# 4. Create storage symlink
php artisan storage:link

# 5. Jalankan backend
php artisan serve
# Server akan berjalan di http://localhost:8000
```

### Step 2: Setup Frontend (Terminal 2)

```powershell
cd frontend

# 1. Install dependencies
npm install

# 2. Pastikan NEXT_PUBLIC_API_URL benar (optional)
# Edit .env.local (jika ada):
#   NEXT_PUBLIC_API_URL=http://localhost:8000

# 3. Run dev server
npm run dev
# Frontend akan berjalan di http://localhost:3000
```

### Step 3: Test

Buka browser:
- Frontend: `http://localhost:3000`
- Backend API test: `http://localhost:8000/api/test`

---

## Troubleshooting

### Error: "SQLSTATE[HY000] [2002] No such file or directory"
**Penyebab:** MySQL tidak running atau config salah
**Solusi:**
- Pastikan MySQL service running (buka Services di Windows)
- ATAU ganti ke SQLite (lihat instruksi di atas)

### Error: "The POST /upload endpoint not found"
**Penyebab:** Database belum di-migrate atau storage symlink belum dibuat
**Solusi:**
```powershell
cd backend
php artisan migrate --force
php artisan storage:link
php artisan serve
```

### Error: "Failed to fetch in app/admin/page.tsx"
**Penyebab:** Backend tidak berjalan
**Solusi:**
- Pastikan di Terminal 1 `php artisan serve` tidak menunjukkan error
- Cek URL di `app/admin/page.tsx` line 45: `const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"`
- Pastikan `http://localhost:8000` sesuai dengan backend server address

### Error: "Network error: Unable to connect to server" saat upload
**Penyebab:** Storage directory tidak dapat ditulis atau symlink tidak ada
**Solusi:**
```powershell
cd backend

# Verify symlink exists
ls -la public/

# Jika storage tidak ada, buat:
php artisan storage:link

# Verify folder permissions (Windows - seharusnya auto)
# Cek folder: storage/app/public/

# Test upload dengan curl:
curl -X POST http://localhost:8000/api/upload `
  -H "Content-Type: multipart/form-data" `
  -F "file=@C:\path\to\test.jpg" `
  -F "folder=avatars"
```

---

## File yang Diperbaiki

1. **`backend/app/Providers/AppServiceProvider.php`**
   - Ditambahkan auto-symlink creation di boot method (support Windows)

2. **`backend/.env.example`**
   - Updated dengan APP_KEY dan APP_URL yang benar
   - Added SQLite option untuk dev tanpa MySQL

3. **`backend/config/cors.php`**
   - Sudah mengizinkan semua origin (ok untuk development)

---

## Next Steps

Jika semua sudah setup:

1. **Backend API test:**
   ```powershell
   curl http://localhost:8000/api/test
   # Response: {"message":"API connected!"}
   ```

2. **Frontend admin page:**
   - Buka `http://localhost:3000/admin`
   - Login dengan email/password
   - Coba upload gambar di tab Projects

3. **Database:**
   - Check tables: `php artisan tinker` lalu `App\Models\User::count()`

---

## Development Mode (Recommended)

Jika ingin menjalankan Frontend + Backend + Queue sekaligus:

```powershell
# Terminal 1 - Backend + Queue + Vite
cd backend
npm run dev

# Terminal 2 - Frontend Next.js
cd frontend
npm run dev
```

Script `npm run dev` di backend menjalankan:
- `php artisan serve` (port 8000)
- `php artisan queue:listen` (untuk async jobs)
- `npm run dev` (Vite untuk asset compilation)

---

Kapan semua setup selesai, error "Failed to fetch" dan "Network error" harus hilang. Jika masih ada, cek log:

```powershell
cd backend
tail -f storage/logs/laravel.log
```

Tunjukkan error dari log tersebut untuk debugging lebih lanjut.

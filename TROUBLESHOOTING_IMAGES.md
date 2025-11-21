# Troubleshooting Guide: Images Not Showing

## Checklist untuk Memastikan Gambar Muncul

### 1. Pastikan Storage Link Sudah Dibuat
```bash
cd backend
php artisan storage:link
```
Ini akan membuat symbolic link: `public/storage` → `storage/app/public`

**Verifikasi**: Cek apakah ada folder `backend/public/storage` yang merupakan link ke `backend/storage/app/public`

### 2. Pastikan File Tersimpan di Lokasi Benar
File seharusnya ada di:
- `backend/storage/app/public/avatars/`
- `backend/storage/app/public/projects/`
- `backend/storage/app/public/company/`
- `backend/storage/app/public/timeline/`

**Bukan** di:
- `backend/storage/app/private/public/` ❌

### 3. Test URL Langsung di Browser
Setelah upload gambar, test URL yang dikembalikan langsung di browser:
```
http://localhost:8000/storage/avatars/nama-file.jpg
```

Jika muncul gambar → URL benar
Jika 404 → storage link belum dibuat atau file tidak ada

### 4. Restart Next.js Dev Server
Setelah mengubah `next.config.ts`, **harus restart**:
```bash
# Stop server (Ctrl+C)
# Start lagi
npm run dev
```

### 5. Cek Console Browser
Buka Developer Tools (F12) → Console tab
Cari error seperti:
- `404 Not Found` → File tidak ada atau URL salah
- `CORS error` → Backend perlu setting CORS
- `Image load failed` → URL tidak accessible

### 6. Verifikasi URL yang Dikembalikan
Saat upload, response dari backend akan berisi:
```json
{
  "url": "http://localhost:8000/storage/avatars/filename.jpg",
  "path": "avatars/filename.jpg",
  "relative": "/storage/avatars/filename.jpg",
  "debug": {
    "base_url": "http://localhost:8000",
    "folder": "avatars",
    "stored_path": "avatars/filename.jpg"
  }
}
```

Pastikan:
- `url` adalah absolute URL lengkap
- `stored_path` menunjukkan file tersimpan di folder yang benar

## Perbaikan yang Sudah Dilakukan

1. ✅ UploadController menggunakan disk 'public' secara eksplisit
2. ✅ URL dikembalikan dalam format `/storage/folder/filename.jpg`
3. ✅ Storage link dibuat otomatis
4. ✅ Next.js config ditambahkan untuk allow external images
5. ✅ ImageWithFallback menggunakan `<img>` tag untuk external URLs
6. ✅ Error handling ditambahkan

## Jika Masih Tidak Muncul

### Option 1: Cek Permissions
```bash
# Di Windows (PowerShell)
icacls "backend\storage\app\public" /grant Users:F /T
```

### Option 2: Manual Test Upload
1. Upload gambar lewat Admin Panel
2. Buka Network tab di DevTools
3. Lihat response dari `/api/upload`
4. Copy URL dari response
5. Paste URL langsung di browser address bar
6. Jika muncul → URL benar, masalah di frontend rendering
7. Jika 404 → Masalah di backend/storage

### Option 3: Cek CORS
Jika ada CORS error, tambahkan di `backend/app/Http/Middleware/Cors.php` atau config CORS di Laravel.

## Debugging Steps

1. **Upload gambar baru** → Cek response URL
2. **Buka URL di browser** → Verifikasi file accessible
3. **Cek console browser** → Lihat error spesifik
4. **Cek Network tab** → Lihat request ke gambar (status code)



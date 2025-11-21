# Test Image Access

## Cara Test Apakah Gambar Bisa Diakses

### 1. Test URL Langsung di Browser
Buka URL berikut di browser (ganti dengan URL yang ada di database):
```
http://localhost:8000/storage/avatars/i0Ik2IsCJRcjmUl4F5DH9923AYvusceUUYpksohT.png
```

**Jika muncul gambar** → Backend OK, masalah di frontend rendering
**Jika 404** → Masalah di backend/storage link

### 2. Cek Console Browser
1. Buka portfolio page di `http://localhost:3000`
2. Buka Developer Tools (F12)
3. Lihat Console tab
4. Harus ada log: `[ImageWithFallback] Loading external image: http://localhost:8000/...`

### 3. Cek Network Tab
1. Buka Network tab di DevTools
2. Filter: "Img" atau ketik nama file gambar
3. Lihat request ke URL gambar
4. Status harus 200 (OK), bukan 404

### 4. Test CORS (jika ada error)
Jika ada error CORS, tambahkan header di Laravel.

## Quick Fix Checklist

- [ ] File ada di `backend/storage/app/public/avatars/`
- [ ] Storage link dibuat: `backend/public/storage` → `backend/storage/app/public`
- [ ] URL di database benar: `http://localhost:8000/storage/avatars/filename.png`
- [ ] Browser console tidak ada error
- [ ] Network tab menunjukkan status 200 untuk request gambar
- [ ] `.htaccess` sudah exclude `/storage/` dari rewrite

## Jika Masih Tidak Muncul

1. **Hard refresh browser**: Ctrl+Shift+R atau Ctrl+F5
2. **Clear browser cache**
3. **Test URL langsung** di address bar
4. **Cek apakah Laravel dev server masih running** di port 8000
5. **Restart Laravel server** jika perlu



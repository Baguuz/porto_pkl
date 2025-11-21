# Fix: Unauthorized Error When Adding Project

## 🐛 Masalah

Error "Unauthorized" muncul ketika mencoba menambahkan project baru di admin panel.

## ✅ Solusi yang Diterapkan

### 1. Fixed Authorization Headers Issue

**Problem:** `headers` tidak update karena `useApi()` dipanggil sekali saat mount.

**Solution:** Mengubah `useApi()` hook menjadi function `getHeaders()` yang dipanggil setiap kali dibutuhkan.

```typescript
// Before
function useApi() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  const headers: HeadersInit = token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
  return { baseUrl, headers } as const;
}

// After
function getHeaders() {
  const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
  return token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };
}
```

### 2. Updated All Protected API Calls

Mengganti penggunaan `headers` menjadi `getHeaders()` di:
- `upsertProject()`
- `deleteProject()`
- `saveProfile()`

```typescript
// Before
const res = await fetch(`${baseUrl}/api/projects`, {
  method: "POST",
  headers,  // ❌ Static headers
  body: JSON.stringify(input),
});

// After
const res = await fetch(`${baseUrl}/api/projects`, {
  method: "POST",
  headers: getHeaders(),  // ✅ Dynamic headers
  body: JSON.stringify(input),
});
```

### 3. Fixed Route Conflicts

**Problem:** `Route::apiResource()` membuat duplicate routes.

**Solution:** Memisahkan routes secara manual:
- Public routes untuk GET (tanpa middleware)
- Protected routes untuk POST/PUT/DELETE (dengan middleware)

```php
// Public read routes
Route::get('/projects', [ProjectController::class, 'index']);
Route::get('/projects/{project}', [ProjectController::class, 'show']);

// Protected routes
Route::middleware('auth.token')->group(function () {
    Route::post('/projects', [ProjectController::class, 'store']);
    Route::put('/projects/{project}', [ProjectController::class, 'update']);
    Route::delete('/projects/{project}', [ProjectController::class, 'destroy']);
});
```

## 🔍 Verifikasi

Jalankan untuk melihat route list:
```bash
php artisan route:list --path=api
```

Pastikan:
- ✅ GET `/api/projects` - Tanpa middleware (public)
- ✅ POST `/api/projects` - Dengan middleware `auth.token`
- ✅ PUT `/api/projects/{project}` - Dengan middleware `auth.token`
- ✅ DELETE `/api/projects/{project}` - Dengan middleware `auth.token`

## 🚀 Testing

1. Login ke admin panel dengan credentials:
   - Email: `admin@example.com`
   - Password: `admin123`

2. Coba tambah project baru di admin panel

3. Cek browser Network tab untuk memastikan Authorization header dikirim:
   ```
   Authorization: Bearer <token>
   ```

4. Verifikasi response sukses dengan status 201

## 📝 Notes

- Token disimpan di `localStorage` dengan key `admin_token`
- Token expire dalam 7 hari
- Middleware `AuthenticateApiToken` validate token hash
- Semua write operations (POST/PUT/DELETE) memerlukan authentication

## 🔧 Troubleshooting

Jika masih error, cek:
1. Token ada di localStorage? (`localStorage.getItem("admin_token")`)
2. Token tidak expired? (check di database `api_tokens`)
3. Authorization header terkirim? (cek di Network tab)
4. Backend server running? (`php artisan serve`)






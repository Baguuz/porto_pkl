# Troubleshooting: Network Error - Unable to Connect to Server

## 🔍 Diagnosis Checklist

### 1. Check Backend Status
```powershell
# Terminal 1: Check if backend is running
curl http://localhost:8000/api/test
```
Expected response: `{"message":"API connected!"}`

If you get error, the backend is NOT running.

---

### 2. Start Backend (If Not Running)

**Option A: Using PowerShell Script (Recommended)**
```powershell
# Run setup script from project root
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\setup.ps1

# Then run server
cd backend
php artisan serve
```

**Option B: Manual Setup**
```powershell
cd backend

# 1. Install dependencies
composer install
npm install

# 2. Setup environment
cp .env.example .env
php artisan key:generate

# 3. Create and migrate database
# For SQLite (default, no MySQL needed):
type nul > database\database.sqlite
php artisan migrate --force

# For MySQL (if you have it running):
# Edit .env and change DB_CONNECTION=mysql
# php artisan migrate --force

# 4. Setup storage
php artisan storage:link

# 5. Run server
php artisan serve
```

Expected output:
```
Laravel development server started: http://127.0.0.1:8000
```

---

### 3. Verify API Connection

In your browser or terminal:
```
http://localhost:8000/api/test
```

Should show: `{"message":"API connected!"}`

---

### 4. Check Frontend Configuration

File: `frontend/.env.local`
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

If this file doesn't exist, create it with the content above.

---

## 🐛 Common Error Scenarios

### Error: "SQLSTATE[HY000] [1045]"
**Problem:** MySQL connection failed (wrong password or server down)

**Solution:**
```powershell
cd backend

# Switch to SQLite for development (simpler)
# Edit .env:
#   Change DB_CONNECTION=mysql to DB_CONNECTION=sqlite
#   Comment out MySQL connection lines

# Create database file
type nul > database\database.sqlite

# Migrate
php artisan migrate --force

# Serve
php artisan serve
```

---

### Error: "SQLSTATE[HY000] [2002]"
**Problem:** MySQL server not found/not running

**Solution:**
```powershell
# Check if MySQL is running on Windows
Get-Service | findstr -i mysql

# Start MySQL service if installed
Start-Service MySQL80  # or MySQL57, MySQL57, etc depending on version

# If MySQL not installed, use SQLite instead (see above)
```

---

### Error: "Class 'Database\Factories\UserFactory' not found"
**Problem:** Composer autoload needs refresh

**Solution:**
```powershell
cd backend
composer dump-autoload
php artisan migrate --force
```

---

### Error: "Route not found" on API endpoints
**Problem:** Routes not properly registered

**Solution:**
```powershell
cd backend
php artisan route:list | findstr api
```

Should show:
```
GET|HEAD       /api/test ........................ Closure
GET|HEAD       /api/projects ................... Api\ProjectController@index
POST           /api/projects ................... Api\ProjectController@store
...
```

If routes are missing, check `backend/routes/api.php`

---

### Error: "File not found" when uploading images
**Problem:** Storage symlink not created

**Solution:**
```powershell
cd backend
php artisan storage:link

# Verify it was created
ls -la public/storage
```

Should output: `storage -> D:\...\storage\app\public` (or similar)

---

### Error in browser console: "401 Unauthorized"
**Problem:** Missing or invalid authentication token

**Solution:**
```
1. Make sure you're logged in at /admin/login
2. Token should be saved in localStorage
3. Check browser DevTools > Application > Local Storage > admin_token
```

---

## 📋 Full Setup from Scratch

```powershell
# 1. Backend Setup
cd backend
composer install
npm install
cp .env.example .env
php artisan key:generate
type nul > database\database.sqlite
php artisan migrate --force
php artisan storage:link
php artisan db:seed

# 2. Start Backend (keep this terminal open)
php artisan serve

# 3. Frontend Setup (new terminal)
cd frontend
npm install

# 4. Create frontend env (if .env.local doesn't exist)
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# 5. Start Frontend (keep this terminal open)
npm run dev

# 6. Open browser
# Frontend: http://localhost:3000
# Backend API: http://localhost:8000/api/test
```

---

## 🔧 Network Error Specific Fixes

### Network Error When Loading Projects/Music Page
```
Frontend shows: "Cannot connect to backend at http://localhost:8000"
```

**Check:**
1. Backend running? `php artisan serve`
2. No error in backend terminal?
3. Frontend .env.local has correct `NEXT_PUBLIC_API_URL`?

**Fix:**
```powershell
# 1. Kill any running processes on port 8000
Get-Process php | Stop-Process -Force
Get-Process node | Stop-Process -Force

# 2. Clear cache
cd backend
php artisan cache:clear
php artisan config:clear

# 3. Start fresh
php artisan serve
```

---

### Network Error When Uploading Image
```
Frontend shows: "Network error: Unable to connect to server"
```

**Check:**
1. Storage symlink created? `ls -la public/storage`
2. Upload folder writable? Check `storage/app/public/` permissions
3. File size not exceeding limit? (Images: 4MB, Audio: 50MB)

**Fix:**
```powershell
cd backend

# Recreate storage symlink
rm public/storage
php artisan storage:link

# Verify it works
ls -la public/storage

# Test upload with PowerShell
$form = @{
    file = Get-Item "C:\path\to\test.jpg"
    folder = "avatars"
}
Invoke-WebRequest -Uri "http://localhost:8000/api/upload" `
    -Method Post `
    -Form $form
```

---

## 📊 Verification Checklist

Use this to verify everything is working:

```powershell
# 1. Backend running?
curl http://localhost:8000/api/test
# ✓ Should return: {"message":"API connected!"}

# 2. Database connected?
cd backend
php artisan tinker
# > DB::select('SELECT 1')
# > exit

# 3. API endpoints accessible?
curl http://localhost:8000/api/projects
curl http://localhost:8000/api/musics
curl http://localhost:8000/api/profile
# ✓ Should return JSON (array or object)

# 4. Frontend can reach backend?
# Open browser console while on http://localhost:3000
# No CORS errors?
# No "Cannot reach server" errors?

# 5. Storage working?
# Try uploading an image via /admin page
# Check if file appears in storage/app/public/avatars/

echo "All checks passed!" -ForegroundColor Green
```

---

## 🆘 Still Stuck?

If still getting "Network error", provide these diagnostics:

1. **Backend terminal output** (when running `php artisan serve`)
2. **Backend log** (`cat storage/logs/laravel.log`)
3. **Network error in browser console** (DevTools > Console tab)
4. **Result of `curl http://localhost:8000/api/test`**
5. **Result of `php artisan route:list | findstr api`**

This will help identify the exact issue.

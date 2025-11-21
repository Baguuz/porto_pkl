# Portfolio Admin Panel - Setup Guide

## 🎉 Upgrade Selesai!

Admin panel portfolio Anda sudah berhasil diupgrade dengan design modern dan elegan. Berikut ringkasan perubahan yang telah dilakukan:

### ✨ Fitur Baru

1. **Admin Panel dengan Sidebar**
   - Sidebar navigation yang elegant dan user-friendly
   - Gradient design dengan icon SVG
   - Mobile responsive dengan tab navigation untuk mobile
   - Logout button terintegrasi

2. **Upgraded Portfolio Frontend**
   - Modern gradient background
   - Sticky header dengan backdrop blur
   - Card design dengan hover effects yang smooth
   - Image hover dengan overlay effect
   - Modern tag display
   - Responsive grid layout (3 columns pada desktop)

3. **Enhanced Login Page**
   - Modern card design dengan backdrop blur
   - Loading spinner yang elegant
   - Better error handling display
   - Link ke portfolio utama

4. **Improved Project Management**
   - Better table design dengan proper spacing
   - Status badges (Published/Draft)
   - Enhanced modal form dengan close button
   - Better input fields dengan focus states
   - Search icon di input field

### 🗄️ Database Setup

Database telah di-seed dengan data sample yang lengkap:
- 1 Admin user (admin@example.com / admin123)
- 1 Profile dengan data lengkap
- 8 Sample projects dengan berbagai kategori

### 🚀 Cara Menjalankan

#### Backend (Laravel)
```bash
cd backend
php artisan serve
```

#### Frontend (Next.js)
```bash
cd frontend
npm run dev
```

### 📝 Admin Credentials

- **Email:** admin@example.com
- **Password:** admin123

### 🎨 Tech Stack

- **Backend:** Laravel 11
- **Frontend:** Next.js 16 + TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** SQLite (default) atau MySQL/PostgreSQL

### 📂 Project Structure

```
porto_pkl/
├── backend/
│   ├── app/
│   │   ├── Models/
│   │   │   ├── Project.php
│   │   │   ├── Profile.php
│   │   │   └── User.php
│   │   └── Http/Controllers/Api/
│   │       ├── ProjectController.php
│   │       └── AuthController.php
│   ├── database/
│   │   ├── migrations/
│   │   └── seeders/
│   │       └── DatabaseSeeder.php
│   └── routes/
│       └── api.php
└── frontend/
    ├── app/
    │   ├── admin/
    │   │   ├── page.tsx (Admin Panel)
    │   │   └── login/
    │   │       └── page.tsx (Login Page)
    │   ├── page.tsx (Portfolio Frontend)
    │   └── layout.tsx
    └── package.json
```

### 🎯 API Endpoints

- `GET /api/projects` - List all projects
- `POST /api/projects` - Create project
- `PUT /api/projects/{id}` - Update project
- `DELETE /api/projects/{id}` - Delete project
- `GET /api/profile` - Get profile
- `POST /api/profile` - Update profile
- `POST /api/login` - Admin login

### 🔧 Customization

#### Mengubah Warna Tema
Semua warna menggunakan Tailwind CSS. Gradient utama menggunakan:
- Blue: `from-blue-500`
- Purple: `to-purple-600`

Edit class Tailwind di komponen untuk mengubah warna.

#### Menambahkan Project Baru
1. Login ke admin panel
2. Klik "Add Project"
3. Isi form
4. Klik "Save Project"

#### Mengupdate Profile
1. Login ke admin panel
2. Klik "Profile" di sidebar
3. Edit informasi
4. Klik "Save Changes"

### 📱 Responsive Design

Semua halaman sudah fully responsive:
- Desktop: Full sidebar layout
- Tablet: Collapsed sidebar with tabs
- Mobile: Top navigation tabs

### 🌗 Dark Mode

Semua halaman mendukung dark mode otomatis mengikuti sistem.

### 🐛 Troubleshooting

**Database Error:**
```bash
cd backend
php artisan migrate:fresh --seed
```

**NPM Errors:**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
```

**Port Already in Use:**
- Backend: Ubah port di `php artisan serve --port=8080`
- Frontend: Ubah di `package.json` atau gunakan flag `-p 3001`

### 📄 License

Free to use for personal and commercial projects.

---

**Dibuat dengan ❤️ menggunakan Laravel & Next.js**






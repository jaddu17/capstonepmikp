# Sistem Informasi & Pelayanan Publik PMI Kabupaten Kulon Progo
### Capstone Project - Teknologi Informasi

Aplikasi web terintegrasi untuk pelayanan publik, pemantauan stok darah, jadwal mobile unit donor darah, publikasi kegiatan kemanusiaan, serta laporan donasi masyarakat pada Palang Merah Indonesia (PMI) Kabupaten Kulon Progo.

Aplikasi ini dibangun dengan pemisahan tegas antara **Presentation Layer (Frontend: React + Vite)** dan **Business Logic/Data Access Layer (Backend: Laravel 11 REST API)**, serta mematuhi seluruh **Standar Operasional Prosedur (SOP) Capstone Project**.

---

## 🚀 Fitur Utama

1. **Dashboard & Manajemen Pelayanan Admin:**
   - **Kelola Berita & Publikasi:** CRUD berita kemanusiaan dan edukasi donor.
   - **Kelola Stok Darah:** Pembaruan jumlah kantong darah (WB, PRC, TC) untuk golongan darah A, B, O, dan AB.
   - **Kelola Jadwal Mobile Unit:** Publikasi lokasi, waktu, dan kuota donor darah.
   - **Laporan Donasi Masuk:** Verifikasi bukti transfer donasi masyarakat.
   - **Pesan Masuk & Respon:** Komunikasi dua arah dengan masyarakat melalui email & WhatsApp langsung.
   - **Infografis Bulanan:** Rekap visual capaian pelayanan dan dokumentasi kegiatan.
2. **Portal Informasi Publik:**
   - Cek stok darah terkini secara real-time.
   - Informasi persyaratan donor darah & edukasi kemanusiaan.
   - Form donasi online dengan upload bukti transfer.
   - Form kontak pengaduan/pertanyaan langsung ke PMI.
3. **Otomatisasi Multi-Channel (Integrasi API WhatsApp):**
   - **WhatsApp Gateway (Fonnte API):** Broadcast otomatis ke Grup WhatsApp PMI Kulon Progo saat ada Berita Baru, Jadwal Donor Baru, dan Perubahan Stok Darah.
   - **Scheduler Harian (`notif:stok-harian`):** Pengiriman rekap ketersediaan kantong darah harian setiap pukul 07:00 WIB.

---

## 🛠️ Tech Stack

- **Backend:** PHP 8.2+, Laravel 11, Laravel Sanctum, MySQL.
- **Frontend:** TypeScript, React 19, Vite 6, TailwindCSS, Lucide React, Sonner Toast.
- **Third-Party APIs:** Fonnte WhatsApp API Gateway, Open-Meteo Weather API.

---

## 💻 Panduan Instalasi & Menjalankan Lokal

### 1. Prasyarat Sistem
- PHP >= 8.2 & Composer
- Node.js >= 18.x & pnpm / npm
- MySQL Server (XAMPP / Laragon / Native)

### 2. Konfigurasi Backend (Laravel)
```bash
# Masuk ke folder backend
cd backend

# Salin konfigurasi environment
cp .env.example .env

# Pasang dependencies
composer install

# Buat Application Key
php artisan key:generate

# Hubungkan symbolic link public storage (untuk asset media upload)
php artisan storage:link

# Jalankan migrasi dan seeder database
php artisan migrate --seed

# Jalankan server backend (Port 8000)
php artisan serve
```

### 3. Konfigurasi Frontend (React + Vite)
```bash
# Buka terminal baru dan masuk ke folder frontend
cd frontend

# Salin konfigurasi environment
cp .env.example .env

# Pasang dependencies
pnpm install # atau npm install

# Jalankan development server (Port 5173)
pnpm run dev # atau npm run dev
```

Buka browser di: **`http://localhost:5173`**

### 4. Build untuk Production
```bash
cd frontend
pnpm run build

# Uji hasil bundle produksi secara lokal
pnpm run preview
```

**Konfigurasi backend untuk server produksi:**

Sebelum website dijalankan di server sungguhan, ubah nilai berikut di file `backend/.env`:
```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://domain-website-anda
FRONTEND_URL=https://domain-website-anda
```

Lalu jalankan:
```bash
cd backend
php artisan config:cache
php artisan route:cache
```

> ⚠️ **Penting:** `APP_DEBUG` wajib bernilai `false` di server produksi. Jika tetap `true`, setiap error akan menampilkan detail internal (path folder server, struktur kode, dan versi framework) kepada pengunjung.
>
> Jangan jalankan `config:cache` di laptop saat development. Jika terlanjur, jalankan `php artisan config:clear` agar perubahan `.env` terbaca kembali.
---

## ⏰ Menjalankan Task Scheduler Otomatis (WhatsApp)

Sistem memiliki task terjadwal otomatis (`notif:stok-harian`) yang mengirimkan rekap stok darah harian ke WhatsApp Group PMI setiap pukul **07:00 WIB**.

### A. Untuk Keperluan Presentasi
Jalankan scheduler worker di terminal backend agar scheduler terus berjalan secara real-time:
```bash
cd backend
php artisan schedule:work
```
*Worker ini akan mengecek antrean tugas terjadwal setiap 1 menit tanpa perlu mengonfigurasi cron Linux.*

### B. Untuk Server Produksi (Linux / VPS / cPanel)
Tambahkan baris berikut ke crontab server pengguna (`crontab -e`):
```bash
* * * * * cd /var/www/capstonepmikp/backend && php artisan schedule:run >> /dev/null 2>&1
```

### C. Eksekusi Seketika (Manual Testing On-Demand)
Untuk langsung menguji notifikasi harian tanpa menunggu jam 07:00:
```bash
cd backend
php artisan notif:stok-harian
```

---

## 🧪 Menjalankan Automated Testing

Untuk memverifikasi integritas seluruh fitur dan kepatuhan SOP Keamanan & Database:
```bash
cd backend
php artisan test
```
---

## 👥 Tim Pengembang & Hak Cipta

- **Institusi:** Program Studi Teknologi Informasi, Universitas Muhammadiyah Yogyakarta
- **Mitra:** Palang Merah Indonesia (PMI) Kabupaten Kulon Progo
- **Tahun:** 2026


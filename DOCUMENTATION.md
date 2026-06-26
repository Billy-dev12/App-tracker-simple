# Dokumentasi Progres Proyek

Di bawah ini adalah catatan progres perubahan dan penambahan fitur pada proyek Progress Tracker & CV Generator.

---

### 2026-06-26 — Inisiasi Proyek & Perencanaan
- **File yang diubah:** `README.md`
- **Apa yang dilakukan:** Membuat inisiasi file README.md dan merancang aplikasi web sederhana berbasis HTML/JS/CSS untuk mencatat progress belajar/kerja serta membuat CV.
- **Mengapa:** Menentukan arah pengerjaan proyek agar efisien, ringan, dan gratis biaya operasional (tanpa database server).
- **Status:** ✅ Selesai (Digantikan oleh rencana baru)

### 2026-06-26 — Penyesuaian Rencana dengan Stack Docker + Hono + SQLite
- **File yang diubah:** `README.md`, `MEMORY_BANK.md`, `DOCUMENTATION.md`, `start-docker.sh`
- **Apa yang dilakukan:** Memperbarui arsitektur aplikasi sesuai request pengguna menjadi berbasis kontainer Docker, backend Hono (Node.js), database SQLite, frontend Alpine.js, dan Cloudflare Tunnel. Menambahkan start-docker.sh karena host memakai Node v26.2.0 yang belum kompatibel dengan better-sqlite3.
- **Mengapa:** Untuk mendukung sinkronisasi real-time antar perangkat (HP & Laptop) secara mandiri dan aman.
- **Status:** ✅ Selesai

### 2026-06-26 — Implementasi Frontend / Antarmuka Pengguna (UI)
- **File yang diubah:** `backend/public/index.html`, `backend/public/style.css`, `backend/public/app.js`
- **Apa yang dilakukan:** Membangun SPA (Single Page Application) responsif menggunakan HTML, Vanilla CSS dengan tema premium dark mode & glassmorphism, serta Alpine.js untuk logika interaksi ke backend. Fitur print CSS juga ditambahkan untuk generator CV.
- **Mengapa:** Untuk menghadirkan antarmuka pengguna (UI) yang nyaman diakses via perangkat seluler maupun laptop sesuai rancangan.
- **Status:** ✅ Selesai (Menunggu pengujian oleh pengguna)

### 2026-06-26 — Implementasi Statistik Target 10 Juta, CV Selektif, & Integrasi Canva
- **File yang diubah:** `backend/src/db.js`, `backend/src/routes/progress.js`, `backend/public/app.js`, `backend/public/index.html`, `backend/public/style.css`
- **Apa yang dilakukan:**
  1. Menambahkan kolom `income` ke database SQLite `progress` dan membuat fungsi migrasi otomatis.
  2. Membuat endpoint `/api/progress/stats` di backend untuk menghitung total pendapatan harian, bulanan, statistik belajar 7 hari terakhir, dan analisis kelayakan target 10 juta.
  3. Memperbarui UI Dashboard dengan menambahkan grid kartu statistik dan progress bar gradasi warna violet-cyan yang dinamis.
  4. Menambahkan panel pemilihan item CV interaktif (checkboxes) di tab CV Generator dan menghubungkannya ke print CSS.
  5. Menambahkan fitur "Salin untuk Canva" yang memformat resume terpilih ke clipboard.
- **Mengapa:** Memenuhi request pengguna untuk memantau kelayakan finansial menuju target Rp 10 juta pertama serta kustomisasi CV sebelum dicetak/diedit di Canva.
- **Status:** ✅ Selesai (Proses verifikasi kontainer Docker sedang berjalan)

### 2026-06-26 — Perbaikan Ekspor-Impor Kolom Pendapatan (Income)
- **File yang diubah:** `backend/src/routes/cv.js`
- **Apa yang dilakukan:** Memperbarui query SELECT pada endpoint ekspor data `/api/cv/export` dan query INSERT pada endpoint impor data `/api/cv/import` agar menyertakan kolom `income` (dengan parsing integer default 0).
- **Mengapa:** Menjamin data pendapatan dan statistik tetap utuh dan akurat saat ditransfer/disinkronisasikan antara server lokal dan server live.
- **Status:** ✅ Selesai

### 2026-06-26 — Pengamanan Repositori Git (.gitignore)
- **File yang diubah:** `.gitignore` (Baru)
- **Apa yang dilakukan:** Membuat file `.gitignore` di root untuk mengabaikan folder database `data/`, file database `*.db`, file konfigurasi `.env`, folder `node_modules/`, dan file log.
- **Mengapa:** Menjamin data pribadi progres, informasi pendapatan sensitif, dan token lingkungan tidak bocor ke publik saat di-push ke GitHub.
- **Status:** ✅ Selesai

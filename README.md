# Progress Tracker & CV Generator (Docker + Hono + SQLite + Alpine.js)

Aplikasi web sederhana dan efisien untuk mencatat perkembangan belajar, pekerjaan, dan pencapaian Anda sehari-hari, serta menghasilkan CV profesional secara otomatis. Proyek ini didesain agar mudah dideploy secara mandiri menggunakan Docker dan diakses dari HP via Cloudflare Tunnel.

## Fitur Utama
- **Log Cepat:** Catat progres harian Anda dengan mudah melalui HP (responsif & mobile-friendly).
- **Timeline:** Lihat riwayat perkembangan belajar dan kerja Anda dalam bentuk linimasa reaktif dengan Alpine.js.
- **SQLite Database:** Penyimpanan data terstruktur menggunakan SQLite tanpa perlu setup database server yang berat.
- **Cloudflare Tunnel Ready:** Terintegrasi langsung dengan kontainer `cloudflared` agar Anda bisa mengakses aplikasi ini dari luar rumah secara aman.
- **Generator CV:** Hasilkan CV bersih dan profesional yang siap dicetak ke PDF.

## Struktur Folder
- `backend/` - Server Node.js (Hono) dan aset frontend (Alpine.js).
- `data/` - Folder penyimpanan database SQLite (dibuat otomatis dan di-mount ke kontainer).

## Cara Menjalankan
1. Salin file `.env.example` menjadi `.env` dan masukkan token Cloudflare Tunnel Anda:
   ```bash
   cp .env.example .env
   ```
2. Jalankan aplikasi menggunakan Docker Compose:
   ```bash
   docker compose up --build -d
   ```
3. Akses aplikasi secara lokal di `http://localhost:3000` atau melalui domain/tunnel Cloudflare yang telah Anda setup.

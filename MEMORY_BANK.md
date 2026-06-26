## Konteks Project
Aplikasi "Progress Tracker & CV Generator" adalah sebuah web app berbasis kontainer Docker. Backend menggunakan Hono (Node.js) dan SQLite (`better-sqlite3`), sedangkan frontend menggunakan HTML, Vanilla CSS, dan Alpine.js (tanpa build step) agar ringan. Aplikasi ini dirancang agar dapat diakses dari luar (misal dari HP saat pengguna sedang ngojol) menggunakan Cloudflare Tunnel (`cloudflared`).

## Keputusan Desain Penting
- **Frontend:** HTML + CSS + Alpine.js. Responsif, interaktif (reaktif), dan sangat ringan tanpa perlu proses build npm run build.
- **Backend:** Node.js dengan web framework Hono. Sangat cepat, modern, dan mudah dikonfigurasi.
- **Penyimpanan:** SQLite (`better-sqlite3`). Data disimpan lokal pada file database `data/tracker.db` yang di-mount keluar dari kontainer Docker agar aman.
- **Aksesibilitas:** Docker Compose mendefinisikan kontainer aplikasi dan kontainer `cloudflared` untuk mengekspos port 3000 ke internet secara aman melalui Cloudflare Tunnel.

## Masalah yang Sedang Dikerjakan
- Menyesuaikan rencana implementasi baru sesuai usulan arsitektur Docker + Hono + SQLite dari pengguna.

## Catatan Teknis Penting
- Folder `data/` harus di-mount sebagai volume ke `/app/data` di dalam kontainer Docker agar database SQLite tidak hilang saat kontainer di-rebuild.
- Cloudflare Tunnel dikonfigurasi secara eksternal langsung di sistem operasi host (tidak dijalankan di dalam kontainer Docker proyek ini), sehingga kontainer Docker cukup melayani port lokal `http://localhost:3000` tanpa memerlukan token tunnel di file `.env`.
- Kolom `income` (INTEGER, default 0) pada tabel `progress` digunakan untuk menyimpan nominal uang yang dihasilkan.
- Endpoint `/api/progress/stats` menghitung pencapaian target 10 juta, konsistensi belajar, pendapatan harian/bulanan, dan pesan prediksi kelayakan target.
- File ekspor-impor data JSON sekarang menyertakan properti `income` agar data statistik sinkron tanpa hilang saat dipindahkan antar perangkat.

## File Kunci Project
- `.gitignore` — Konfigurasi untuk mengecualikan file sensitif dan database dari Git.
- `docker-compose.yml` — Konfigurasi orkestrasi kontainer Docker.
- `start-docker.sh` — Skrip pembantu untuk build & run Docker manual (tanpa compose).
- `backend/Dockerfile` — Instruksi build untuk kontainer backend Hono.
- `backend/src/db.js` — Koneksi database SQLite dan setup skema tabel.
- `backend/src/index.js` — Entrypoint server backend Hono.
- `backend/public/index.html` — Halaman UI reaktif berbasis Alpine.js.

## TODO Berikutnya
- [ ] Verifikasi kestabilan server di Docker setelah penambahan fitur statistik.
- [ ] Uji coba input progres dengan nominal pendapatan melalui UI.
- [ ] Verifikasi kalkulasi kelayakan target 10 juta harian/bulanan.
- [ ] Uji fitur cetak PDF dan fitur copy Canva untuk memastikan pemfilteran data terpilih berjalan dengan benar.

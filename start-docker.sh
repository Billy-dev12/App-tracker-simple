#!/bin/bash

# Hentikan kontainer lama jika ada
echo "Menghentikan kontainer lama jika ada..."
docker stop billy-tracker-app 2>/dev/null
docker rm billy-tracker-app 2>/dev/null

# Pastikan folder data lokal ada untuk mounting database SQLite
mkdir -p data

# Bangun Docker Image menggunakan Node.js 20 LTS (kompatibel dengan better-sqlite3)
echo "Membangun image Docker (ini akan mengompilasi dengan aman di Node v20)..."
docker build -t billy-tracker-backend ./backend

# Jalankan kontainer Docker di localhost:3000
echo "Menjalankan aplikasi di http://localhost:3000..."
docker run -d \
  --name billy-tracker-app \
  -p 3000:3000 \
  -v "$(pwd)/data:/app/data" \
  -v "$(pwd)/.env:/app/.env" \
  --restart unless-stopped \
  billy-tracker-backend

echo "Aplikasi siap di http://localhost:3000!"
echo "Untuk melihat log, jalankan: docker logs -f billy-tracker-app"

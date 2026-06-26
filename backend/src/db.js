import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const dbPath = path.resolve(process.env.DATABASE_PATH || './data/tracker.db');

// Pastikan direktori untuk database SQLite ada sebelum inisialisasi
const dbDir = path.dirname(dbPath);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

console.log(`Menghubungkan ke SQLite database di: ${dbPath}`);
const db = new Database(dbPath);

// Aktifkan Foreign Key support dan WAL mode untuk performa lebih baik
db.pragma('foreign_keys = ON');
db.pragma('journal_mode = WAL');

// Buat tabel progress jika belum ada
db.exec(`
  CREATE TABLE IF NOT EXISTS progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    date TEXT NOT NULL,
    description TEXT,
    created_at TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

// Migrasi database: Tambahkan kolom income jika belum ada
try {
  db.exec(`ALTER TABLE progress ADD COLUMN income INTEGER DEFAULT 0;`);
  console.log('Migrasi database: Kolom income berhasil ditambahkan.');
} catch (error) {
  // Kolom mungkin sudah ada, tidak perlu melakukan apa-apa
}

console.log('Tabel database berhasil diinisialisasi.');

export default db;

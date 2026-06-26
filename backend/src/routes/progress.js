import { Hono } from 'hono';
import db from '../db.js';

const progressRouter = new Hono();

// GET /api/progress - Ambil semua catatan progres (mendukung filter kategori dan pencarian)
progressRouter.get('/', (c) => {
  const category = c.req.query('category');
  const search = c.req.query('search');

  let query = 'SELECT * FROM progress';
  const params = [];
  const conditions = [];

  if (category) {
    conditions.push('category = ?');
    params.push(category);
  }

  if (search) {
    conditions.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  // Urutkan berdasarkan tanggal terbaru
  query += ' ORDER BY date DESC, id DESC';

  try {
    const stmt = db.prepare(query);
    const rows = stmt.all(...params);
    return c.json({ success: true, data: rows });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return c.json({ success: false, message: 'Gagal mengambil data progres' }, 500);
  }
});

// GET /api/progress/stats - Ambil statistik progres dan kelayakan keuangan
progressRouter.get('/stats', (c) => {
  try {
    // 1. Total Income
    const totalIncomeRow = db.prepare('SELECT SUM(income) as total FROM progress').get();
    const total_income = totalIncomeRow.total || 0;
    const target_income = 10000000;
    const remaining_income = Math.max(0, target_income - total_income);

    // 2. Income hari ini
    const todayStr = new Date().toLocaleDateString('sv').split(' ')[0]; // format YYYY-MM-DD
    const incomeTodayRow = db.prepare('SELECT SUM(income) as total FROM progress WHERE date = ?').get(todayStr);
    const income_today = incomeTodayRow.total || 0;

    // 3. Income bulan ini
    const thisMonthStr = todayStr.substring(0, 7); // format YYYY-MM
    const incomeMonthRow = db.prepare('SELECT SUM(income) as total FROM progress WHERE date LIKE ?').get(`${thisMonthStr}-%`);
    const income_this_month = incomeMonthRow.total || 0;

    // 4. Statistik belajar 7 hari terakhir (hari unik aktif belajar)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const sevenDaysAgoStr = sevenDaysAgo.toLocaleDateString('sv').split(' ')[0];
    
    const learningDaysRow = db.prepare(`
      SELECT COUNT(DISTINCT date) as days 
      FROM progress 
      WHERE date >= ? AND (category = 'Belajar' OR category = 'Skill')
    `).get(sevenDaysAgoStr);
    const learning_days_active_7d = learningDaysRow.days || 0;

    // 5. Kelayakan & Proyeksi Target 10 Juta
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 29);
    const thirtyDaysAgoStr = thirtyDaysAgo.toLocaleDateString('sv').split(' ')[0];
    
    // Total income 30 hari terakhir
    const income30dRow = db.prepare('SELECT SUM(income) as total FROM progress WHERE date >= ?').get(thirtyDaysAgoStr);
    const income_30d = income30dRow.total || 0;
    
    // Hari aktif (jumlah hari unik yang memiliki pencatatan dalam 30 hari terakhir)
    const activeDaysRow = db.prepare('SELECT COUNT(DISTINCT date) as days FROM progress WHERE date >= ?').get(thirtyDaysAgoStr);
    const active_days = activeDaysRow.days || 1;
    
    const daily_average = Math.round(income_30d / Math.max(1, active_days));
    const projected_monthly = daily_average * 30;

    let days_to_target = null;
    let readiness_status = 'MULAI SEKARANG';
    let readiness_message = 'Catat progres dan pendapatan pertamamu untuk mulai menghitung kelayakan target 10 juta! 😉';

    if (total_income >= target_income) {
      readiness_status = 'CONGRATS! 🎉';
      readiness_message = 'Luar biasa! Kamu sudah mencapai target Rp 10.000.000 pertamamu! Terus kembangkan skill-mu! 🚀';
      days_to_target = 0;
    } else if (daily_average > 0) {
      days_to_target = Math.ceil(remaining_income / daily_average);
      
      if (daily_average >= 200000) {
        readiness_status = 'SANGAT LAYAK! 🔥';
        readiness_message = `Dengan rata-rata Rp ${daily_average.toLocaleString('id-ID')}/hari kerja, kamu diproyeksikan mencapai 10 juta dalam ${days_to_target} hari lagi. Sangat mantap! 🚀`;
      } else if (daily_average >= 100000) {
        readiness_status = 'LAYAK! 💪';
        readiness_message = `Pendapatan rata-rata Rp ${daily_average.toLocaleString('id-ID')}/hari. Kamu diproyeksikan mencapai target dalam ${days_to_target} hari. Tetap konsisten ngojol dan belajar!`;
      } else {
        readiness_status = 'OTW LAYAK! 👍';
        readiness_message = `Rata-rata Rp ${daily_average.toLocaleString('id-ID')}/hari. Butuh sekitar ${days_to_target} hari kerja lagi. Yuk tingkatkan skill-mu agar bisa dapat orderan/kerjaan bernilai lebih tinggi!`;
      }
    } else if (total_income > 0) {
      readiness_status = 'PERLU KONSISTENSI';
      readiness_message = 'Kamu sudah mulai menghasilkan uang! Catat pendapatan harianmu lebih konsisten agar kita bisa memproyeksikan targetmu dengan akurat.';
    }

    return c.json({
      success: true,
      data: {
        total_income,
        target_income,
        remaining_income,
        income_today,
        income_this_month,
        learning_days_active_7d,
        daily_average,
        projected_monthly,
        days_to_target,
        readiness_status,
        readiness_message
      }
    });
  } catch (error) {
    console.error('Error fetching stats:', error);
    return c.json({ success: false, message: 'Gagal mengambil data statistik' }, 500);
  }
});

// GET /api/progress/:id - Ambil satu progres detail
progressRouter.get('/:id', (c) => {
  const id = c.req.param('id');
  try {
    const stmt = db.prepare('SELECT * FROM progress WHERE id = ?');
    const row = stmt.get(id);

    if (!row) {
      return c.json({ success: false, message: 'Data progres tidak ditemukan' }, 404);
    }

    return c.json({ success: true, data: row });
  } catch (error) {
    console.error('Error fetching single progress:', error);
    return c.json({ success: false, message: 'Gagal mengambil data progres' }, 500);
  }
});

// POST /api/progress - Tambah progres baru
progressRouter.post('/', async (c) => {
  try {
    const body = await c.req.json();
    const { title, category, date, description, income } = body;

    // Validasi sederhana
    if (!title || !category || !date) {
      return c.json({ 
        success: false, 
        message: 'Judul (title), kategori (category), dan tanggal (date) wajib diisi' 
      }, 400);
    }

    const parsedIncome = parseInt(income, 10) || 0;

    const stmt = db.prepare(`
      INSERT INTO progress (title, category, date, description, income)
      VALUES (?, ?, ?, ?, ?)
    `);
    const result = stmt.run(title, category, date, description || '', parsedIncome);

    const newProgress = db.prepare('SELECT * FROM progress WHERE id = ?').get(result.lastInsertRowid);

    return c.json({ success: true, data: newProgress }, 201);
  } catch (error) {
    console.error('Error creating progress:', error);
    return c.json({ success: false, message: 'Gagal menambahkan data progres' }, 500);
  }
});

// PUT /api/progress/:id - Edit progres
progressRouter.put('/:id', async (c) => {
  const id = c.req.param('id');
  try {
    const body = await c.req.json();
    const { title, category, date, description, income } = body;

    // Cek apakah data ada
    const checkStmt = db.prepare('SELECT id FROM progress WHERE id = ?');
    if (!checkStmt.get(id)) {
      return c.json({ success: false, message: 'Data progres tidak ditemukan' }, 404);
    }

    // Validasi sederhana
    if (!title || !category || !date) {
      return c.json({ 
        success: false, 
        message: 'Judul (title), kategori (category), dan tanggal (date) wajib diisi' 
      }, 400);
    }

    const parsedIncome = parseInt(income, 10) || 0;

    const stmt = db.prepare(`
      UPDATE progress 
      SET title = ?, category = ?, date = ?, description = ?, income = ?
      WHERE id = ?
    `);
    stmt.run(title, category, date, description || '', parsedIncome, id);

    const updatedProgress = db.prepare('SELECT * FROM progress WHERE id = ?').get(id);

    return c.json({ success: true, data: updatedProgress });
  } catch (error) {
    console.error('Error updating progress:', error);
    return c.json({ success: false, message: 'Gagal mengupdate data progres' }, 500);
  }
});

// DELETE /api/progress/:id - Hapus progres
progressRouter.delete('/:id', (c) => {
  const id = c.req.param('id');
  try {
    const checkStmt = db.prepare('SELECT id FROM progress WHERE id = ?');
    if (!checkStmt.get(id)) {
      return c.json({ success: false, message: 'Data progres tidak ditemukan' }, 404);
    }

    const stmt = db.prepare('DELETE FROM progress WHERE id = ?');
    stmt.run(id);

    return c.json({ success: true, message: 'Data progres berhasil dihapus' });
  } catch (error) {
    console.error('Error deleting progress:', error);
    return c.json({ success: false, message: 'Gagal menghapus data progres' }, 500);
  }
});

export default progressRouter;

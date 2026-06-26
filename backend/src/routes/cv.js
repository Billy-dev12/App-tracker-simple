import { Hono } from 'hono';
import db from '../db.js';

const cvRouter = new Hono();

// GET /api/cv - Ambil data progres yang dikelompokkan berdasarkan kategori untuk rendering CV
cvRouter.get('/', (c) => {
  try {
    const stmt = db.prepare('SELECT * FROM progress ORDER BY date DESC, id DESC');
    const rows = stmt.all();

    // Kelompokkan data berdasarkan kategori
    const cvData = {
      profil: {
        nama: "Billy",
        pekerjaan: "Professional Progress Tracker",
        deskripsi: "Mengembangkan diri secara mandiri di sela-sela aktivitas harian."
      },
      pengalaman_kerja: [],
      pembelajaran: [],
      pencapaian: [],
      skill: [],
      lainnya: []
    };

    rows.forEach(item => {
      const formattedItem = {
        id: item.id,
        title: item.title,
        date: item.date,
        description: item.description
      };

      const categoryLower = item.category.toLowerCase();
      if (categoryLower.includes('kerja') || categoryLower.includes('ngojol')) {
        cvData.pengalaman_kerja.push(formattedItem);
      } else if (categoryLower.includes('belajar') || categoryLower.includes('pembelajaran') || categoryLower.includes('kursus')) {
        cvData.pembelajaran.push(formattedItem);
      } else if (categoryLower.includes('pencapaian') || categoryLower.includes('prestasi')) {
        cvData.pencapaian.push(formattedItem);
      } else if (categoryLower.includes('skill') || categoryLower.includes('keahlian')) {
        cvData.skill.push(formattedItem);
      } else {
        cvData.lainnya.push(formattedItem);
      }
    });

    return c.json({ success: true, data: cvData });
  } catch (error) {
    console.error('Error generating CV data:', error);
    return c.json({ success: false, message: 'Gagal menghasilkan data CV' }, 500);
  }
});

// GET /api/export - Ekspor seluruh isi tabel progress sebagai JSON
cvRouter.get('/export', (c) => {
  try {
    const stmt = db.prepare('SELECT title, category, date, description, income FROM progress ORDER BY date DESC');
    const rows = stmt.all();
    
    // Set headers agar browser langsung mendownload file JSON
    c.header('Content-Type', 'application/json');
    c.header('Content-Disposition', 'attachment; filename=tracker-backup.json');
    
    return c.json(rows);
  } catch (error) {
    console.error('Error exporting data:', error);
    return c.json({ success: false, message: 'Gagal mengekspor data' }, 500);
  }
});

// POST /api/import - Impor data progress dari array JSON
cvRouter.post('/import', async (c) => {
  try {
    const body = await c.req.json();
    
    // Validasi data input harus berupa array
    const items = Array.isArray(body) ? body : (body.data && Array.isArray(body.data) ? body.data : null);
    if (!items) {
      return c.json({ success: false, message: 'Format data tidak valid. Harus berupa array JSON berisi progress.' }, 400);
    }

    const mode = c.req.query('mode') || 'merge'; // 'merge' atau 'overwrite'
    
    // Mulai SQLite Transaction untuk performa & keamanan data (atomic operation)
    const runImport = db.transaction((progressItems) => {
      if (mode === 'overwrite') {
        db.prepare('DELETE FROM progress').run();
      }

      const insertStmt = db.prepare(`
        INSERT INTO progress (title, category, date, description, income)
        VALUES (?, ?, ?, ?, ?)
      `);

      let count = 0;
      for (const item of progressItems) {
        if (item.title && item.category && item.date) {
          const parsedIncome = parseInt(item.income, 10) || 0;
          insertStmt.run(item.title, item.category, item.date, item.description || '', parsedIncome);
          count++;
        }
      }
      return count;
    });

    const importedCount = runImport(items);

    return c.json({ 
      success: true, 
      message: `Berhasil mengimpor ${importedCount} data progres dengan mode: ${mode}` 
    });
  } catch (error) {
    console.error('Error importing data:', error);
    return c.json({ success: false, message: 'Gagal mengimpor data. Cek format JSON Anda.' }, 500);
  }
});

export default cvRouter;

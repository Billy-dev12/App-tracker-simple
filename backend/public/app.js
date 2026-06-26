document.addEventListener('alpine:init', () => {
  Alpine.data('trackerApp', () => ({
    currentTab: 'dashboard', // dashboard, cv, settings
    progressList: [],
    cvData: null,
    stats: null,
    loading: false,
    toastMsg: '',
    
    // Form data
    formData: {
      title: '',
      category: 'Belajar', // Default
      date: new Date().toISOString().split('T')[0],
      description: '',
      income: '' // Nominal pendapatan (opsional)
    },

    categories: ['Belajar', 'Kerja/Ngojol', 'Pencapaian', 'Skill', 'Lainnya'],
    
    // State CV Selektif
    selectedCvItems: [],

    async init() {
      await this.fetchProgress();
      await this.fetchStats();
    },

    showToast(msg) {
      this.toastMsg = msg;
      setTimeout(() => this.toastMsg = '', 3000);
    },

    async fetchProgress() {
      this.loading = true;
      try {
        const res = await fetch('/api/progress');
        const json = await res.json();
        if (json.success) {
          this.progressList = json.data;
        }
      } catch (err) {
        console.error('Fetch error:', err);
        this.showToast('Gagal memuat data!');
      } finally {
        this.loading = false;
      }
    },

    async fetchStats() {
      try {
        const res = await fetch('/api/progress/stats');
        const json = await res.json();
        if (json.success) {
          this.stats = json.data;
        }
      } catch (err) {
        console.error('Stats fetch error:', err);
      }
    },

    async saveProgress() {
      if (!this.formData.title) {
        this.showToast('Judul wajib diisi!');
        return;
      }
      
      this.loading = true;
      try {
        const res = await fetch('/api/progress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(this.formData)
        });
        const json = await res.json();
        if (json.success) {
          this.showToast('Tersimpan!');
          // Reset form
          this.formData.title = '';
          this.formData.description = '';
          this.formData.income = '';
          await this.fetchProgress();
          await this.fetchStats();
        } else {
          this.showToast('Gagal: ' + json.message);
        }
      } catch (err) {
        console.error('Save error:', err);
        this.showToast('Gagal menyimpan data!');
      } finally {
        this.loading = false;
      }
    },

    async deleteProgress(id) {
      if (!confirm('Yakin ingin menghapus catatan ini?')) return;
      
      this.loading = true;
      try {
        const res = await fetch(`/api/progress/${id}`, { method: 'DELETE' });
        const json = await res.json();
        if (json.success) {
          this.showToast('Dihapus!');
          await this.fetchProgress();
          await this.fetchStats();
        }
      } catch (err) {
        console.error('Delete error:', err);
        this.showToast('Gagal menghapus data!');
      } finally {
        this.loading = false;
      }
    },

    async loadCV() {
      this.loading = true;
      try {
        const res = await fetch('/api/cv');
        const json = await res.json();
        if (json.success) {
          this.cvData = json.data;
          
          // Centang semua item progres secara default saat pertama kali load
          const allIds = [];
          const collectIds = (items) => {
            if (Array.isArray(items)) {
              items.forEach(item => allIds.push(item.id));
            }
          };
          collectIds(this.cvData.pengalaman_kerja);
          collectIds(this.cvData.pembelajaran);
          collectIds(this.cvData.pencapaian);
          collectIds(this.cvData.skill);
          collectIds(this.cvData.lainnya);
          
          this.selectedCvItems = allIds;
        }
      } catch (err) {
        console.error('CV load error:', err);
        this.showToast('Gagal memuat CV!');
      } finally {
        this.loading = false;
      }
    },

    toggleAllCvItems(checked) {
      if (!this.cvData) return;
      if (!checked) {
        this.selectedCvItems = [];
        return;
      }
      
      const allIds = [];
      const collectIds = (items) => {
        if (Array.isArray(items)) {
          items.forEach(item => allIds.push(item.id));
        }
      };
      collectIds(this.cvData.pengalaman_kerja);
      collectIds(this.cvData.pembelajaran);
      collectIds(this.cvData.pencapaian);
      collectIds(this.cvData.skill);
      collectIds(this.cvData.lainnya);
      this.selectedCvItems = allIds;
    },

    switchTab(tab) {
      this.currentTab = tab;
      if (tab === 'dashboard') {
        this.fetchProgress();
        this.fetchStats();
      } else if (tab === 'cv') {
        this.loadCV();
      }
    },

    printCV() {
      window.print();
    },

    copyToCanva() {
      if (!this.cvData) return;
      
      let text = `=== CV / PORTOFOLIO - BILLY ===\n`;
      text += `Pekerjaan: ${this.cvData.profil.pekerjaan}\n`;
      text += `Deskripsi: ${this.cvData.profil.deskripsi}\n\n`;

      const getSelected = (items) => items.filter(item => this.selectedCvItems.includes(item.id));

      const kerja = getSelected(this.cvData.pengalaman_kerja);
      if (kerja.length > 0) {
        text += `--- PENGALAMAN KERJA & PROYEK ---\n`;
        kerja.forEach(item => {
          text += `* [${item.date}] ${item.title}\n`;
          if (item.description) text += `  Deskripsi: ${item.description}\n`;
        });
        text += `\n`;
      }

      const belajar = getSelected(this.cvData.pembelajaran);
      if (belajar.length > 0) {
        text += `--- RIWAYAT PEMBELAJARAN ---\n`;
        belajar.forEach(item => {
          text += `* [${item.date}] ${item.title}\n`;
          if (item.description) text += `  Catatan: ${item.description}\n`;
        });
        text += `\n`;
      }

      const pencapaian = getSelected([...this.cvData.pencapaian, ...this.cvData.skill]);
      if (pencapaian.length > 0) {
        text += `--- PENCAPAIAN & SKILL BARU ---\n`;
        pencapaian.forEach(item => {
          text += `* [${item.date}] ${item.title}\n`;
          if (item.description) text += `  Catatan: ${item.description}\n`;
        });
        text += `\n`;
      }

      navigator.clipboard.writeText(text).then(() => {
        this.showToast('📋 Teks CV tersalin! Silakan paste (Ctrl+V) ke template Canva.');
      }).catch(err => {
        console.error('Copy failed:', err);
        this.showToast('Gagal menyalin teks!');
      });
    },

    getBadgeClass(category) {
      const cat = category.toLowerCase();
      if (cat.includes('kerja') || cat.includes('ngojol')) return 'badge-kerja';
      if (cat.includes('belajar') || cat.includes('kursus')) return 'badge-belajar';
      if (cat.includes('pencapaian') || cat.includes('prestasi')) return 'badge-pencapaian';
      if (cat.includes('skill') || cat.includes('keahlian')) return 'badge-skill';
      return 'badge-lainnya';
    },

    // Settings actions
    async exportData() {
      window.open('/api/cv/export', '_blank');
    },

    async importData(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target.result);
          
          this.loading = true;
          const res = await fetch('/api/cv/import?mode=merge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
          });
          const json = await res.json();
          if (json.success) {
            this.showToast('Data berhasil diimpor!');
            event.target.value = ''; // Reset file input
            this.fetchProgress();
            this.fetchStats();
          } else {
            this.showToast('Gagal: ' + json.message);
          }
        } catch (err) {
          this.showToast('Gagal membaca file JSON!');
        } finally {
          this.loading = false;
        }
      };
      reader.readAsText(file);
    }
  }));
});

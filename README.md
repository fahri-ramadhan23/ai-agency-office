# FAHRI AGENT OFFICE — Executive 3D Operations

Sistem monitoring & kendali virtual berbasis **React + TypeScript + Vite + Three.js** dengan database **SQLite** lokal (`node:sqlite` + real-time SSE server) untuk memvisualisasikan seluruh pekerjaan nyata tim AI agent milik **Moh Fahri Ramadhan** di dalam kantor arsitektural 3D bergaya modern.

## Fitur Utama

1. **Kantor Arsitektural 3D Interaktif:** Ruangan direksi dengan foto profil asli, pusat komando dengan papan kanban, 4 divisi berpartisi kaca, serta 6 staf berseragam bergaya Roblox yang berjalan antar ruangan membawa map tugas.
2. **Database SQLite Lokal + Real-Time SSE (`server/`):**
   - `data/fahri_office.db` menyimpan tabel relasional `tasks`, `activity_events`, dan `metrics_snapshot`.
   - `npm run office` menjalankan server lokal `http://127.0.0.1:4177` yang menyinkronkan aksi agent (`node server/logEvent.mjs ...`) dan konfirmasi CEO secara langsung ke browser.
   - `npm run sync-db` mengekspor `public/live-state.json` untuk publikasi statis GitHub Pages.
3. **Antrean Konfirmasi CEO (`ACC & Jalankan` / `Tunda`):** Boss dapat menyetujui atau menunda antrean proyek langsung dari antarmuka kantor, memicu pergerakan 3D serta memperbarui grafik dan log aktivitas secara persisten.

## Menjalankan Dengan Database SQLite Live

```bash
npm install
npm run build
npm run office
```

Lalu buka `http://127.0.0.1:4177`.

## Cara Membuka Kantor Setelah Laptop Dinyalakan Ulang
1. Buka folder `ai-agency-office` di laptop, lalu klik **dua kali** `BUKA_KANTOR.bat`.
2. Tunggu sampai jendela server menampilkan `FAHRI AGENT OFFICE (SQLite + SSE) aktif di http://127.0.0.1:4177`.
3. Browser otomatis membuka `http://127.0.0.1:4177` — di situlah kantor 3D, antrean CEO, grafik, dan log aktivitas dipantau.
4. Menutup jendela **Fahri Agent Office Server** akan menghentikan kantor; buka lagi `.bat` itu untuk menyalakannya kembali.

## Membuka & Memantau Lewat HP
Halaman statis `/ai-office/` pada repo GitHub Pages `porto-baru` sudah diperbarui dari `dist/`. Buka alamat itu di browser HP (bookmark sekali saja). Mode HP memakai `live-state.json`, jadi perubahan dibaca dari snapshot terbaru. Untuk data live dari SQLite, tetap pakai laptop + `BUKA_KANTOR.bat`.

## Notifikasi Balasan Gmail
1. Klik tombol **Pasang & Salin Script** di panel Gmail kantor: kode disalin otomatis dan tab `script.google.com` terbuka. Atau buka manual dengan akun `fahriramaramadhan@gmail.com`.
2. Tempel kode yang tersalin, simpan.
3. Deploy → New deployment → Web app: Execute as **Me**, Who has access **Anyone**, lalu salin Web app URL.
4. Di panel kanan kantor, tempel URL itu ke kolom **Notifikasi Gmail**, klik **Simpan**, lalu **Cek Sekarang**.
5. Tombol **Buka Gmail (ACC manual)** dipakai bila ada CAPTCHA/konfirmasi login; agen otomatis tidak dapat melewati verifikasi tersebut.

Catatan: GitHub hanya menyimpan kode mentah (backup/sinkron). Data SQLite (`data/fahri_office.db`) sengaja tidak di-upload demi kerahasiaan, sehingga akan dibuat ulang otomatis dengan data awal jika menjalankan di laptop/clone baru.

## Sinkronisasi ke GitHub
```bash
git pull origin main
git add -A && git commit -m "Update kantor" && git push origin main
```

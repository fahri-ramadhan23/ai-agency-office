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

Hasil akhir tidak dipublikasikan di sini. Untuk menjalankan dan melihatnya, kloning repositori ini lalu jalankan `npm install && npm run dev`.

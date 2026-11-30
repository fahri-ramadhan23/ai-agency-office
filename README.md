# FAHRI AGENT OFFICE — Executive 3D Operations

Sistem kantor virtual 3D interaktif (**React + TypeScript + Vite + Three.js**) yang terhubung langsung ke database **SQLite** lokal (`data/fahri_office.db`) serta real-time **Server-Sent Events (`SSE`)** untuk memantau alur kerja nyata dari pencarian proyek hingga audit & penagihan.

## Arsitektur Sistem

- **Ruangan & Staf 3D (`src/scene/`):** Interior kantor modern dengan lantai kayu oak, marmer travertine, dinding panel kayu, papan nama 3D `FAHRI AGENT OFFICE`, bingkai foto `profile.jpg` di Ruang Direksi, serta 6 karakter 3D berseragam bergaya Roblox (*Moh Fahri Ramadhan [CEO]*, *Aria [Manager]*, *Raka [Job Hunter]*, *Dimas [Engineering]*, *Nadia [Editorial]*, *Bima [QA & Finance]*).
- **Database Nyata SQLite (`server/db.mjs`):** Memakai modul bawaan Node.js `node:sqlite` tanpa instalasi server database tambahan (`tasks`, `activity_events`, `metrics_snapshot`).
- **Live Office Server & Event Bridge (`server/officeServer.mjs`, `server/logEvent.mjs`):** Menjalankan REST API + SSE di port `4177` dan otomatis mengekspor snapshot aman ke `public/live-state.json` untuk GitHub Pages.

## Cara Menjalankan Mode Database Live (Lokal)

```bash
npm run build
npm run office
```

Buka **`http://127.0.0.1:4177/`** di browser untuk memakai mode **SQLite Live**. Setiap tugas atau konfirmasi (`ACC & Jalankan` / `Tunda`) akan langsung tersimpan di `data/fahri_office.db`.

Mengirim aktivitas nyata dari agen/CLI ke visualisasi kantor 3D:

```bash
node server/logEvent.mjs hunter manager "Bid Baru Masuk" "Raka menemukan proyek web baru."
```

Live showcase GitHub Pages: [https://fahri-ramadhan23.github.io/porto-baru/ai-office/](https://fahri-ramadhan23.github.io/porto-baru/ai-office/)

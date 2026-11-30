# Fahri Studio — Kantor Virtual 3D Multi-Agent

Aplikasi web interaktif 3D bergaya studio arsitektural modern (*Roblox-inspired 3D office*) yang dibangun menggunakan **React + TypeScript + Vite + Three.js** untuk memvisualisasikan cara kerja tim AI agent milik **Moh Fahri Ramadhan**.

## Arsitektur Ruangan & Divisi 3D

- **Ruang Direksi Eksekutif (Boss / CEO — Moh Fahri Ramadhan):** Ruang berpartisi kaca dengan lantai travertine, bingkai foto profil asli, sofa tamu, dan eksekutif berjas biru tua + dasi emas.
- **Pusat Komando (Operations Manager — Aria):** Meja rapat tim, papan kanban dinding, serta koordinator berseragam blazer indigo & headset komunikasi.
- **Divisi 1 — Job Hunter AI (Raka):** Pemantau peluang portal *Projects.co.id* dan kotak masuk lamaran jarak jauh.
- **Divisi 2 — Engineering Lab (Dimas):** Pembangun aplikasi web interaktif, server rack mini, dan deployment GitHub Pages.
- **Divisi 3 — Editorial & Docs (Nadia):** Penulis naskah media, proposal penawaran, dan spesifikasi SRS.
- **Divisi 4 — QA & Finance Lead (Bima):** Pengaudit mutu kode/XLSX dan pengawal invoicing klien.

## Fitur Utama

1. **Kantor 3D Interaktif Penuh:** Putar kamera (`OrbitControls`), zoom, atau gunakan preset kamera (*Seluruh Kantor*, *Ruang CEO*, *Ruang Manager*, *4 Divisi Kerja*).
2. **Karakter Berseragam Berjalan Antar Ruangan:** Setiap agen berjalan melewati koridor kaca membawa map tugas dari satu ruangan ke ruangan tujuan saat koordinasi berlangsung.
3. **Perintah Langsung CEO & Analitik:** Kirim instruksi proyek langsung dari HUD untuk melihat karakter 3D mengeksekusi alur kerja, diikuti pembaruan KPI, grafik mingguan, grafik produktivitas divisi, dan log aktivitas.

## Menjalankan Secara Lokal

```bash
npm install
npm run dev
```

Build produksi TypeScript + Vite:

```bash
npm run build
```

Live web: [https://fahri-ramadhan23.github.io/porto-baru/ai-office/](https://fahri-ramadhan23.github.io/porto-baru/ai-office/)

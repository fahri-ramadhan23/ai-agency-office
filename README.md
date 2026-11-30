# Fahri AI Studio — Virtual Multi-Agent Office

Pusat kendali visual berbasis web untuk menggambarkan cara kerja sistem AI agent **Moh Fahri Ramadhan** selayaknya kantor modern sungguhan:

- **Ruang Direksi (Founder & CEO — Moh Fahri Ramadhan):** Pengarah strategi, pemberi persetujuan kontrak/proyek, dan pengirim perintah kerja langsung.
- **Pusat Komando (Operations Manager — Aria):** Menyortir peluang masuk, membagi beban kerja, dan meneruskan persetujuan antar divisi.
- **Divisi 1 — Job Hunter AI (Raka):** Pemantauan portal proyek (*Projects.co.id*), email balasan media/korporat, dan pencarian peluang baru.
- **Divisi 2 — Engineering Lab (Dimas):** Pembangunan aplikasi web interaktif, prototipe UI, dan publikasi ke GitHub Pages.
- **Divisi 3 — Editorial & Docs (Nadia):** Penulisan artikel teknis, spesifikasi SRS, proposal, dan dokumen pendukung.
- **Divisi 4 — QA & Finance Lead (Bima):** Audit mutu kode/berkas QC serta verifikasi kesiapan penagihan klien.

## Fitur Utama

1. **Denah Kantor Modern Interaktif (SVG):** Ruangan kaca modern dengan staf berseragam tiap divisi, meja kerja, serta animasi paket tugas mengalir di koridor antar ruangan.
2. **Inspektur Divisi:** Klik ruangan mana pun untuk melihat tanggung jawab, alur serah terima, dan metrik nyata.
3. **Perintah Langsung CEO:** Form interaktif untuk mengirim tugas baru dari CEO -> Manager -> Divisi -> QA dengan pembaruan grafik, counter KPI, dan log aktivitas real-time.
4. **Analitik Pure-SVG Zero-Dependency:** Grafik Tren Output Mingguan dan Produktivitas per Divisi berjalan penuh secara lokal maupun di GitHub Pages tanpa ketergantungan CDN eksternal.

## Cara Menjalankan Lokal

Buka langsung `index.html` di browser, atau jalankan web server lokal sederhana:

```bash
python -m http.server 8080
```

Live showcase terintegrasi di portofolio: [https://fahri-ramadhan23.github.io/porto-baru/ai-office/](https://fahri-ramadhan23.github.io/porto-baru/ai-office/)

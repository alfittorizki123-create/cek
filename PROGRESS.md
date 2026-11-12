# Catatan Progres Belajar: StokSegar API

Dokumen ini adalah sumber kebenaran (single source of truth) untuk melacak status modul, fitur yang berjalan, riwayat sesi, dan keputusan teknis. **Diperbarui langsung oleh Navigator/AI.**

---

## Log Aktivitas Terakhir
- **Waktu Pembaruan:** 2026-11-12 23:45:30
- **Modul Sedang Dipelajari:** Modul 3 - Express
- **Langkah Aktif:** [Modul 3 / Langkah 5] Commit Server Express & Gerbang Kelulusan (5 Pertanyaan Pemahaman)
- **Topik Pembahasan:**
  - Seluruh 9 endpoint kontrak v1 teruji di Postman (`422 INSUFFICIENT_STOCK`, `200 Ringkasan Usia Simpan`, `201 Created`, `404 RESOURCE_NOT_FOUND`)
  - Dokumentasi `README.md` diperbarui dengan panduan menjalankan server Express (`npm run dev` / `npm start`)
  - Persiapan commit akhir & evaluasi pemahaman Modul 3

---

## Ringkasan Status Modul
- [x] Modul 0: Fondasi (Lulus - Tag `v0-modul0` di commit `05c2081`)
- [x] Modul 1: Node.js (Lulus - Tag `v1-modul1` di commit `f6255e2`)
- [x] Modul 2: HTTP & REST (Lulus - Tag `v2-modul2` di commit `6987399`)
- [ ] Modul 3: Express (Menunggu commit & 5 kuis kelulusan)
- [ ] Modul 4: Database PostgreSQL (Belum dimulai)
- [ ] Modul 5: Validasi, Auth & Keamanan (Belum dimulai)
- [ ] Modul 6: Kualitas & Dokumentasi (Belum dimulai)
- [ ] Modul 7: Integrasi Layanan (Belum dimulai)
- [ ] Modul 8: Deployment & DevOps Dasar (Belum dimulai)
- [ ] Modul 9: Lanjutan & Skalabilitas (Belum dimulai)

---

## Informasi Lingkungan & Tooling
- **Sistem Operasi:** Windows
- **Code Editor:** Visual Studio Code
- **Versi Node.js:** v24.14.1
- **Versi npm:** 11.11.0
- **Versi Git:** 2.53.0.windows.1
- **Repo GitHub:** `alfittorizki123-create/cek`

---

## Keputusan Teknis & Fitur Berjalan
1. **Penyimpanan Memori Sementara:** Menggunakan struktur data objek JavaScript murni di Modul 0 untuk mematangkan logika bisnis sebelum beralih ke database.
2. **Integritas Stok Fisik:** Menolak mutasi `terpakai`/`terbuang` jika kuantitas melebihi sisa stok yang ada (*non-negative stock constraint*).
3. **Konvensi Riwayat Git:** Menerapkan *conventional commits* (`chore:`, `feat:`, `docs:`, `refactor:`) dan alur branch + PR.
4. **Modularisasi & Asinkron:** Memisahkan logika ke `kalkulatorStok.js` (CommonJS) serta membungkus alur eksekusi di `hitungStok.js` dengan `async/await` + `try/catch`.
5. **Repo GitHub Aktif:** Repo direname dari `stoksegar-api` ke `cek`.
6. **Pengelolaan Dokumen Progres:** File `PROGRESS.md` selalu diperbarui langsung oleh Navigator/AI.
7. **CLI Persistensi JSON (Modul 1):** CLI pencatat stok di `cli/` (`index.js` + `storage.js`) memakai `node:fs/promises`, `node:path`, `EventEmitter`, dan `dotenv` dengan penyimpanan lokal diabaikan `.gitignore` (`cli/data/`).
8. **Kontrak API REST v1 (Modul 2):** Kontrak di `docs/api-contract.md` menetapkan prefix `/api/v1`, 9 endpoint (`/bahan`, `/mutasi`, `/stok/ringkasan`), query params pagination/filter/sort, serta amplop JSON seragam `{ success, message, data, meta }` / `{ success: false, error: { code, message, details } }`.
9. **Server Express Berlapis (Modul 3):** Implementasi Express v5.3.0 di `src/` dengan pemisahan `app.js` vs `server.js`, arsitektur berlapis (`routes -> controllers -> services -> memoryStore`) memakai Dependency Injection, serta `notFoundHandler` + `errorHandler` terpusat.

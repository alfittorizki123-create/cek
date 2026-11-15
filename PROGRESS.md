# Catatan Progres Belajar: StokSegar API

Dokumen ini adalah sumber kebenaran (single source of truth) untuk melacak status modul, fitur yang berjalan, riwayat sesi, dan keputusan teknis. **Diperbarui langsung oleh Navigator/AI.**

---

## Log Aktivitas Terakhir
- **Waktu Pembaruan:** 2026-11-15 08:50:00
- **Modul Sedang Dipelajari:** Modul 4 - Database (Lulus) -> Siap Masuk Modul 5 - Validasi, Auth, Keamanan
- **Langkah Aktif:** [Modul 4 / Langkah 10] Kunci Tag `v4-modul4`, Push GitHub, & Cek Prasyarat Modul 5
- **Topik Pembahasan:**
  - Evaluasi 5 pertanyaan Modul 4 tuntas dan lulus 100%
  - Migrasi PostgreSQL 16 via Prisma ORM v7.10.1 (driver adapter `@prisma/adapter-pg` + `pg`)
  - Transaksi ACID database (`prisma.$transaction`) untuk integritas stok & penolakan mutasi negatif `422`
  - Analisis query `EXPLAIN ANALYZE` membuktikan indeks komposit `[bahan_id, tanggal]` aktif

---

## Ringkasan Status Modul
- [x] Modul 0: Fondasi (Lulus - Tag `v0-modul0` di commit `05c2081`)
- [x] Modul 1: Node.js (Lulus - Tag `v1-modul1` di commit `f6255e2`)
- [x] Modul 2: HTTP & REST (Lulus - Tag `v2-modul2` di commit `6987399`)
- [x] Modul 3: Express (Lulus - Tag `v3-modul3` di commit `ad5e749`)
- [x] Modul 4: Database PostgreSQL (Lulus - Siap tag `v4-modul4` & push GitHub)
- [ ] Modul 5: Validasi, Auth & Keamanan (Siap dimulai)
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
10. **Persistensi Relasional PostgreSQL via Prisma (Modul 4):** Mengganti memori sementara ke PostgreSQL 16 dengan skema Prisma (`bahan` 1-to-many `mutasi_stok`, `onDelete: Cascade`, composite index `[bahan_id, tanggal]`), driver adapter `@prisma/adapter-pg`, seeder otomatis, dan transaksi ACID (`prisma.$transaction`) untuk menjamin konsistensi stok fisik.

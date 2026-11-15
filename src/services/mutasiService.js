const AppError = require('../errors/AppError');

const JENIS_VALID = ['masuk', 'terpakai', 'terbuang'];
const SATU_HARI_MS = 24 * 60 * 60 * 1000;

function hitungSisaDariMutasi(daftarMutasi = []) {
  return daftarMutasi.reduce((total, m) => {
    return m.jenis === 'masuk' ? total + m.jumlah : total - m.jumlah;
  }, 0);
}

function buatMutasiService(prisma) {
  async function semua(query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const sort = query.sort === 'tanggal' ? 'asc' : 'desc';

    const where = {};

    if (query.bahan_id !== undefined) {
      const bahanId = Number(query.bahan_id);
      if (!Number.isInteger(bahanId)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Filter bahan_id harus berupa angka bulat');
      }
      where.bahan_id = bahanId;
    }

    if (query.jenis !== undefined) {
      const jenis = String(query.jenis).trim().toLowerCase();
      if (!JENIS_VALID.includes(jenis)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Filter jenis tidak valid', [
          `Nilai 'jenis' harus salah satu dari: ${JENIS_VALID.join(', ')}`,
        ]);
      }
      where.jenis = jenis;
    }

    const [totalData, rows] = await Promise.all([
      prisma.mutasiStok.count({ where }),
      prisma.mutasiStok.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { tanggal: sort },
        include: { bahan: { select: { nama: true } } },
      }),
    ]);

    const items = rows.map((r) => ({
      id: r.id,
      bahan_id: r.bahan_id,
      nama_bahan: r.bahan ? r.bahan.nama : null,
      jenis: r.jenis,
      jumlah: r.jumlah,
      tanggal: r.tanggal,
      catatan: r.catatan,
    }));

    const totalHalaman = Math.max(1, Math.ceil(totalData / limit));

    return {
      items,
      meta: {
        page,
        limit,
        total_data: totalData,
        total_halaman: totalHalaman,
      },
    };
  }

  async function cariById(id) {
    const mutasiId = Number(id);
    if (!Number.isInteger(mutasiId)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'ID mutasi harus berupa angka bulat');
    }

    const r = await prisma.mutasiStok.findUnique({
      where: { id: mutasiId },
      include: { bahan: { select: { nama: true } } },
    });

    if (!r) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Mutasi dengan id ${id} tidak ditemukan`);
    }

    return {
      id: r.id,
      bahan_id: r.bahan_id,
      nama_bahan: r.bahan ? r.bahan.nama : null,
      jenis: r.jenis,
      jumlah: r.jumlah,
      tanggal: r.tanggal,
      catatan: r.catatan,
    };
  }

  async function catat(payload) {
    const bahanId = Number(payload.bahan_id);
    const jenis = typeof payload.jenis === 'string' ? payload.jenis.trim().toLowerCase() : '';
    const jumlah = Number(payload.jumlah);

    if (!Number.isInteger(bahanId) || !JENIS_VALID.includes(jenis) || !Number.isFinite(jumlah) || jumlah <= 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Input mutasi tidak valid', [
        'Wajib isi bahan_id (integer), jenis (masuk/terpakai/terbuang), dan jumlah (> 0)',
      ]);
    }

    // Eksekusi transaksi ACID terisolasi
    return await prisma.$transaction(async (tx) => {
      const bahan = await tx.bahan.findUnique({
        where: { id: bahanId },
      });

      if (!bahan) {
        throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${bahanId} tidak ditemukan`);
      }

      const mutasiSebelum = await tx.mutasiStok.findMany({
        where: { bahan_id: bahanId },
      });

      const sisaSaatIni = hitungSisaDariMutasi(mutasiSebelum);

      if (jenis !== 'masuk' && sisaSaatIni < jumlah) {
        throw new AppError(
          422,
          'INSUFFICIENT_STOCK',
          `Stok ${bahan.nama} tidak mencukupi (tersisa ${sisaSaatIni} ${bahan.satuan}, diminta ${jumlah} ${bahan.satuan})`
        );
      }

      const mutasiBaru = await tx.mutasiStok.create({
        data: {
          bahan_id: bahanId,
          jenis,
          jumlah,
          tanggal: payload.tanggal ? new Date(payload.tanggal) : new Date(),
          catatan: payload.catatan ? String(payload.catatan).trim() : null,
        },
      });

      const sisaTerkini = jenis === 'masuk' ? sisaSaatIni + jumlah : sisaSaatIni - jumlah;

      return {
        id: mutasiBaru.id,
        bahan_id: mutasiBaru.bahan_id,
        jenis: mutasiBaru.jenis,
        jumlah: mutasiBaru.jumlah,
        tanggal: mutasiBaru.tanggal,
        sisa_stok_terkini: sisaTerkini,
      };
    });
  }

  async function ringkasanStok() {
    const daftarBahan = await prisma.bahan.findMany({
      include: {
        mutasi: {
          orderBy: { tanggal: 'desc' },
        },
      },
      orderBy: { id: 'asc' },
    });

    const sekarang = Date.now();

    return daftarBahan.map((bahan) => {
      const sisaStok = hitungSisaDariMutasi(bahan.mutasi);
      const masukTerakhir = bahan.mutasi.find((m) => m.jenis === 'masuk') || null;

      const usiaSimpanHari = masukTerakhir
        ? Math.max(0, Math.floor((sekarang - new Date(masukTerakhir.tanggal).getTime()) / SATU_HARI_MS))
        : null;

      let statusKesegaran = 'KOSONG';
      if (sisaStok > 0 && usiaSimpanHari !== null) {
        if (usiaSimpanHari >= bahan.batas_simpan_hari) {
          statusKesegaran = 'KADALUARSA';
        } else if (usiaSimpanHari >= bahan.batas_simpan_hari - 1) {
          statusKesegaran = 'SEGERA_PAKAI';
        } else {
          statusKesegaran = 'SEGAR';
        }
      }

      return {
        bahan_id: bahan.id,
        nama: bahan.nama,
        satuan: bahan.satuan,
        sisa_stok: sisaStok,
        status_stok: sisaStok <= bahan.batas_stok_minim ? 'MENIPIS' : 'AMAN',
        usia_simpan_hari: usiaSimpanHari,
        batas_simpan_hari: bahan.batas_simpan_hari,
        status_kesegaran: statusKesegaran,
      };
    });
  }

  return { semua, cariById, catat, ringkasanStok };
}

module.exports = { buatMutasiService };
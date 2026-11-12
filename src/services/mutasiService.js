const AppError = require('../errors/AppError');

const JENIS_VALID = ['masuk', 'terpakai', 'terbuang'];
const SATU_HARI_MS = 24 * 60 * 60 * 1000;

function hitungSisaPerBahan(daftarMutasi, bahanId) {
  return daftarMutasi
    .filter((m) => m.bahan_id === bahanId)
    .reduce((total, m) => (m.jenis === 'masuk' ? total + m.jumlah : total - m.jumlah), 0);
}

function buatMutasiService(store) {
  function namaBahanById(bahanId) {
    const bahan = store.bahan.find((b) => b.id === bahanId);
    return bahan ? bahan.nama : null;
  }

  function semua(query = {}) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
    const sort = query.sort || '-tanggal';

    let hasil = store.mutasi.map((m) => ({
      ...m,
      nama_bahan: namaBahanById(m.bahan_id),
    }));

    if (query.bahan_id !== undefined) {
      const filterBahanId = Number(query.bahan_id);
      hasil = hasil.filter((m) => m.bahan_id === filterBahanId);
    }

    if (query.jenis !== undefined) {
      const jenis = String(query.jenis).trim().toLowerCase();
      if (!JENIS_VALID.includes(jenis)) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Filter jenis tidak valid', [
          `Nilai 'jenis' harus salah satu dari: ${JENIS_VALID.join(', ')}`,
        ]);
      }
      hasil = hasil.filter((m) => m.jenis === jenis);
    }

    const arah = sort === 'tanggal' ? 1 : -1;
    hasil.sort((a, b) => (new Date(a.tanggal) - new Date(b.tanggal)) * arah);

    const totalData = hasil.length;
    const totalHalaman = Math.max(1, Math.ceil(totalData / limit));
    const offset = (page - 1) * limit;
    const items = hasil.slice(offset, offset + limit);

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

  function cariById(id) {
    const mutasiId = Number(id);
    const ditemukan = store.mutasi.find((m) => m.id === mutasiId);
    if (!ditemukan) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Mutasi dengan id ${id} tidak ditemukan`);
    }
    return ditemukan;
  }

  function catat(payload) {
    const bahanId = Number(payload.bahan_id);
    const jenis = typeof payload.jenis === 'string' ? payload.jenis.trim().toLowerCase() : '';
    const jumlah = Number(payload.jumlah);

    if (!Number.isInteger(bahanId) || !JENIS_VALID.includes(jenis) || !Number.isFinite(jumlah) || jumlah <= 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Input mutasi tidak valid', [
        'Wajib isi bahan_id (integer), jenis (masuk/terpakai/terbuang), dan jumlah (> 0)',
      ]);
    }

    const bahan = store.bahan.find((b) => b.id === bahanId);
    if (!bahan) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${payload.bahan_id} tidak ditemukan`);
    }

    const sisaSaatIni = hitungSisaPerBahan(store.mutasi, bahanId);
    if (jenis !== 'masuk' && sisaSaatIni < jumlah) {
      throw new AppError(
        422,
        'INSUFFICIENT_STOCK',
        `Stok ${bahan.nama} tidak mencukupi (tersisa ${sisaSaatIni} ${bahan.satuan}, diminta ${jumlah} ${bahan.satuan})`
      );
    }

    const mutasiBaru = {
      id: store.nextMutasiId++,
      bahan_id: bahanId,
      jenis,
      jumlah,
      tanggal: payload.tanggal || new Date().toISOString(),
      catatan: payload.catatan ? String(payload.catatan).trim() : '',
    };

    store.mutasi.push(mutasiBaru);
    const sisaTerkini = hitungSisaPerBahan(store.mutasi, bahanId);

    return {
      ...mutasiBaru,
      sisa_stok_terkini: sisaTerkini,
    };
  }

  function ringkasanStok() {
    const sekarang = Date.now();

    return store.bahan.map((bahan) => {
      const mutasiBahan = store.mutasi.filter((m) => m.bahan_id === bahan.id);
      const sisaStok = hitungSisaPerBahan(store.mutasi, bahan.id);

      const daftarMasuk = mutasiBahan
        .filter((m) => m.jenis === 'masuk')
        .sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

      const masukTerakhir = daftarMasuk[0] || null;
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
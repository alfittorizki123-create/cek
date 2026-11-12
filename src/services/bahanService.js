const AppError = require('../errors/AppError');

function hitungSisaPerBahan(daftarMutasi, bahanId) {
  return daftarMutasi
    .filter((m) => m.bahan_id === bahanId)
    .reduce((total, m) => {
      return m.jenis === 'masuk' ? total + m.jumlah : total - m.jumlah;
    }, 0);
}

function buatBahanService(store) {
  function denganSisaStok(item) {
    return { ...item, sisa_stok: hitungSisaPerBahan(store.mutasi, item.id) };
  }

  function semua() {
    return store.bahan.map(denganSisaStok);
  }

  function cariById(id) {
    const bahanId = Number(id);
    const ditemukan = store.bahan.find((b) => b.id === bahanId);
    if (!ditemukan) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }
    return denganSisaStok(ditemukan);
  }

  function tambah(payload) {
    const { nama, satuan, batas_simpan_hari, batas_stok_minim } = payload;
    const namaBersih = typeof nama === 'string' ? nama.trim().toLowerCase() : '';

    if (!namaBersih || typeof satuan !== 'string' || !satuan.trim()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Input tidak valid', [
        "Field 'nama' dan 'satuan' wajib diisi berupa teks",
      ]);
    }

    if (store.bahan.some((b) => b.nama === namaBersih)) {
      throw new AppError(409, 'DUPLICATE_RESOURCE', `Bahan '${namaBersih}' sudah terdaftar`);
    }

    const bahanBaru = {
      id: store.nextBahanId++,
      nama: namaBersih,
      satuan: satuan.trim().toLowerCase(),
      batas_simpan_hari: Number(batas_simpan_hari ?? 3),
      batas_stok_minim: Number(batas_stok_minim ?? 1),
    };

    store.bahan.push(bahanBaru);
    return denganSisaStok(bahanBaru);
  }

  function ubah(id, payload) {
    const bahanId = Number(id);
    const item = store.bahan.find((b) => b.id === bahanId);
    if (!item) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }

    const { nama, satuan, batas_simpan_hari, batas_stok_minim } = payload;

    if (nama !== undefined) {
      const namaBaru = String(nama).trim().toLowerCase();
      if (!namaBaru) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Input tidak valid', ["Field 'nama' tidak boleh kosong"]);
      }
      if (store.bahan.some((b) => b.nama === namaBaru && b.id !== bahanId)) {
        throw new AppError(409, 'DUPLICATE_RESOURCE', `Bahan '${namaBaru}' sudah terdaftar`);
      }
      item.nama = namaBaru;
    }

    if (satuan !== undefined) item.satuan = String(satuan).trim().toLowerCase();
    if (batas_simpan_hari !== undefined) item.batas_simpan_hari = Number(batas_simpan_hari);
    if (batas_stok_minim !== undefined) item.batas_stok_minim = Number(batas_stok_minim);

    return denganSisaStok(item);
  }

  function hapus(id) {
    const bahanId = Number(id);
    const index = store.bahan.findIndex((b) => b.id === bahanId);
    if (index === -1) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }
    store.bahan.splice(index, 1);
  }

  return { semua, cariById, tambah, ubah, hapus };
}

module.exports = { buatBahanService };
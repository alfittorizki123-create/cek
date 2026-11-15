const AppError = require('../errors/AppError');

function hitungSisaDariMutasi(daftarMutasi = []) {
  return daftarMutasi.reduce((total, m) => {
    return m.jenis === 'masuk' ? total + m.jumlah : total - m.jumlah;
  }, 0);
}

function buatBahanService(prisma) {
  function formatBahan(item) {
    const sisa = hitungSisaDariMutasi(item.mutasi);
    const { mutasi, ...sisaKolom } = item;
    return { ...sisaKolom, sisa_stok: sisa };
  }

  async function semua() {
    const daftar = await prisma.bahan.findMany({
      include: { mutasi: true },
      orderBy: { id: 'asc' },
    });
    return daftar.map(formatBahan);
  }

  async function cariById(id) {
    const bahanId = Number(id);
    if (!Number.isInteger(bahanId)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'ID bahan harus berupa angka bulat');
    }

    const item = await prisma.bahan.findUnique({
      where: { id: bahanId },
      include: { mutasi: true },
    });

    if (!item) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }

    return formatBahan(item);
  }

  async function tambah(payload) {
    const { nama, satuan, batas_simpan_hari, batas_stok_minim } = payload;
    const namaBersih = typeof nama === 'string' ? nama.trim().toLowerCase() : '';

    if (!namaBersih || typeof satuan !== 'string' || !satuan.trim()) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Input tidak valid', [
        "Field 'nama' dan 'satuan' wajib diisi berupa teks",
      ]);
    }

    const sudahAda = await prisma.bahan.findUnique({
      where: { nama: namaBersih },
    });

    if (sudahAda) {
      throw new AppError(409, 'DUPLICATE_RESOURCE', `Bahan '${namaBersih}' sudah terdaftar`);
    }

    const bahanBaru = await prisma.bahan.create({
      data: {
        nama: namaBersih,
        satuan: satuan.trim().toLowerCase(),
        batas_simpan_hari: Number(batas_simpan_hari ?? 3),
        batas_stok_minim: Number(batas_stok_minim ?? 1.0),
      },
    });

    return { ...bahanBaru, sisa_stok: 0 };
  }

  async function ubah(id, payload) {
    const bahanId = Number(id);
    if (!Number.isInteger(bahanId)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'ID bahan harus berupa angka bulat');
    }

    const item = await prisma.bahan.findUnique({
      where: { id: bahanId },
      include: { mutasi: true },
    });

    if (!item) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }

    const dataUpdate = {};
    const { nama, satuan, batas_simpan_hari, batas_stok_minim } = payload;

    if (nama !== undefined) {
      const namaBaru = String(nama).trim().toLowerCase();
      if (!namaBaru) {
        throw new AppError(400, 'VALIDATION_ERROR', 'Input tidak valid', ["Field 'nama' tidak boleh kosong"]);
      }
      const namaKembar = await prisma.bahan.findFirst({
        where: { nama: namaBaru, NOT: { id: bahanId } },
      });
      if (namaKembar) {
        throw new AppError(409, 'DUPLICATE_RESOURCE', `Bahan '${namaBaru}' sudah terdaftar`);
      }
      dataUpdate.nama = namaBaru;
    }

    if (satuan !== undefined) dataUpdate.satuan = String(satuan).trim().toLowerCase();
    if (batas_simpan_hari !== undefined) dataUpdate.batas_simpan_hari = Number(batas_simpan_hari);
    if (batas_stok_minim !== undefined) dataUpdate.batas_stok_minim = Number(batas_stok_minim);

    const hasil = await prisma.bahan.update({
      where: { id: bahanId },
      data: dataUpdate,
      include: { mutasi: true },
    });

    return formatBahan(hasil);
  }

  async function hapus(id) {
    const bahanId = Number(id);
    if (!Number.isInteger(bahanId)) {
      throw new AppError(400, 'VALIDATION_ERROR', 'ID bahan harus berupa angka bulat');
    }

    const item = await prisma.bahan.findUnique({ where: { id: bahanId } });
    if (!item) {
      throw new AppError(404, 'RESOURCE_NOT_FOUND', `Bahan dengan id ${id} tidak ditemukan`);
    }

    await prisma.bahan.delete({ where: { id: bahanId } });
  }

  return { semua, cariById, tambah, ubah, hapus };
}

module.exports = { buatBahanService };
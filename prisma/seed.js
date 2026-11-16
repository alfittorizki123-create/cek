require('dotenv').config({ quiet: true });
const bcrypt = require('bcryptjs');
const prisma = require('../src/db/prisma');

async function main() {
  console.log('Membersihkan data lama...');
  await prisma.mutasiStok.deleteMany();
  await prisma.bahan.deleteMany();
  await prisma.user.deleteMany();

  console.log('Menyemai data master bahan...');
  const ayam = await prisma.bahan.create({
    data: { nama: 'ayam', satuan: 'kg', batas_simpan_hari: 3, batas_stok_minim: 2.0 },
  });
  const kentang = await prisma.bahan.create({
    data: { nama: 'kentang', satuan: 'kg', batas_simpan_hari: 14, batas_stok_minim: 3.0 },
  });
  const wortel = await prisma.bahan.create({
    data: { nama: 'wortel', satuan: 'kg', batas_simpan_hari: 7, batas_stok_minim: 2.0 },
  });
  const tomat = await prisma.bahan.create({
    data: { nama: 'tomat', satuan: 'kg', batas_simpan_hari: 5, batas_stok_minim: 1.5 },
  });
  const buncis = await prisma.bahan.create({
    data: { nama: 'buncis', satuan: 'kg', batas_simpan_hari: 4, batas_stok_minim: 1.5 },
  });

  console.log('Menyemai data mutasi awal...');
  const kemarin = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
  const hariIni = new Date();

  await prisma.mutasiStok.createMany({
    data: [
      { bahan_id: ayam.id, jenis: 'masuk', jumlah: 10.0, tanggal: kemarin, catatan: 'Belanja supplier' },
      { bahan_id: ayam.id, jenis: 'terpakai', jumlah: 8.5, tanggal: hariIni, catatan: 'Masak makan siang' },
      { bahan_id: kentang.id, jenis: 'masuk', jumlah: 8.0, tanggal: kemarin, catatan: 'Stok awal kentang' },
      { bahan_id: wortel.id, jenis: 'masuk', jumlah: 5.0, tanggal: kemarin, catatan: 'Stok awal wortel' },
      { bahan_id: tomat.id, jenis: 'masuk', jumlah: 3.0, tanggal: kemarin, catatan: 'Stok awal tomat' },
      { bahan_id: buncis.id, jenis: 'masuk', jumlah: 4.0, tanggal: kemarin, catatan: 'Stok awal buncis' },
    ],
  });

  console.log('Menyemai akun pengguna (password di-hash dengan bcrypt)...');
  const passwordHash = await bcrypt.hash('password123', 10);

  await prisma.user.createMany({
    data: [
      {
        nama: 'Pak Bos (Pemilik)',
        email: 'pemilik@lapaksteak.com',
        password: passwordHash,
        role: 'pemilik',
      },
      {
        nama: 'Budi (Karyawan)',
        email: 'karyawan@lapaksteak.com',
        password: passwordHash,
        role: 'karyawan',
      },
    ],
  });

  console.log('Seeding selesai dengan sukses!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
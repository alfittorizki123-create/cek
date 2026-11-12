function buatMemoryStore() {
  const bahan = [
    { id: 1, nama: 'ayam', satuan: 'kg', batas_simpan_hari: 3, batas_stok_minim: 2 },
    { id: 2, nama: 'kentang', satuan: 'kg', batas_simpan_hari: 14, batas_stok_minim: 3 },
    { id: 3, nama: 'wortel', satuan: 'kg', batas_simpan_hari: 7, batas_stok_minim: 2 },
    { id: 4, nama: 'tomat', satuan: 'kg', batas_simpan_hari: 5, batas_stok_minim: 1.5 },
    { id: 5, nama: 'buncis', satuan: 'kg', batas_simpan_hari: 4, batas_stok_minim: 1.5 },
  ];

  // Tanggal dibuat relatif agar nanti demo usia simpan di Langkah 4 selalu akurat
  const kemarin = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const hariIni = new Date().toISOString();

  const mutasi = [
    { id: 1, bahan_id: 1, jenis: 'masuk', jumlah: 10, tanggal: kemarin, catatan: 'Belanja pagi' },
    { id: 2, bahan_id: 1, jenis: 'terpakai', jumlah: 8.5, tanggal: hariIni, catatan: 'Masak steak siang' },
    { id: 3, bahan_id: 2, jenis: 'masuk', jumlah: 8, tanggal: kemarin, catatan: 'Stok kentang' },
  ];

  return {
    bahan,
    mutasi,
    nextBahanId: 6,
    nextMutasiId: 4,
  };
}

module.exports = { buatMemoryStore };
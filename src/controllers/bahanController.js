function buatBahanController(bahanService) {
  async function getSemua(req, res) {
    const data = await bahanService.semua();
    res.status(200).json({
      success: true,
      message: 'Daftar bahan berhasil diambil',
      data,
    });
  }

  async function getDetail(req, res) {
    const data = await bahanService.cariById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Detail bahan berhasil diambil',
      data,
    });
  }

  async function buatBaru(req, res) {
    const data = await bahanService.tambah(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Bahan baru berhasil ditambahkan',
      data,
    });
  }

  async function perbarui(req, res) {
    const data = await bahanService.ubah(req.params.id, req.body || {});
    res.status(200).json({
      success: true,
      message: 'Data bahan berhasil diperbarui',
      data,
    });
  }

  async function hapus(req, res) {
    await bahanService.hapus(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Bahan berhasil dihapus',
      data: null,
    });
  }

  return { getSemua, getDetail, buatBaru, perbarui, hapus };
}

module.exports = { buatBahanController };
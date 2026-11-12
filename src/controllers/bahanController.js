function buatBahanController(bahanService) {
  function getSemua(req, res) {
    const data = bahanService.semua();
    res.status(200).json({
      success: true,
      message: 'Daftar bahan berhasil diambil',
      data,
    });
  }

  function getDetail(req, res) {
    const data = bahanService.cariById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Detail bahan berhasil diambil',
      data,
    });
  }

  function buatBaru(req, res) {
    const data = bahanService.tambah(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Bahan baru berhasil ditambahkan',
      data,
    });
  }

  function perbarui(req, res) {
    const data = bahanService.ubah(req.params.id, req.body || {});
    res.status(200).json({
      success: true,
      message: 'Data bahan berhasil diperbarui',
      data,
    });
  }

  function hapus(req, res) {
    bahanService.hapus(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Bahan berhasil dihapus',
      data: null,
    });
  }

  return { getSemua, getDetail, buatBaru, perbarui, hapus };
}

module.exports = { buatBahanController };
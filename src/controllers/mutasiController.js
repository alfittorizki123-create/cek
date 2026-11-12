function buatMutasiController(mutasiService) {
  function getSemua(req, res) {
    const { items, meta } = mutasiService.semua(req.query);
    res.status(200).json({
      success: true,
      message: 'Riwayat mutasi stok berhasil diambil',
      data: items,
      meta,
    });
  }

  function getDetail(req, res) {
    const data = mutasiService.cariById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Detail mutasi berhasil diambil',
      data,
    });
  }

  function catatMutasi(req, res) {
    const data = mutasiService.catat(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Mutasi stok berhasil dicatat',
      data,
    });
  }

  function getRingkasan(req, res) {
    const data = mutasiService.ringkasanStok();
    res.status(200).json({
      success: true,
      message: 'Ringkasan stok berhasil diambil',
      data,
    });
  }

  return { getSemua, getDetail, catatMutasi, getRingkasan };
}

module.exports = { buatMutasiController };
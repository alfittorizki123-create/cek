function buatMutasiController(mutasiService) {
  async function getSemua(req, res) {
    const { items, meta } = await mutasiService.semua(req.query);
    res.status(200).json({
      success: true,
      message: 'Riwayat mutasi stok berhasil diambil',
      data: items,
      meta,
    });
  }

  async function getDetail(req, res) {
    const data = await mutasiService.cariById(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Detail mutasi berhasil diambil',
      data,
    });
  }

  async function catatMutasi(req, res) {
    const data = await mutasiService.catat(req.body || {});
    res.status(201).json({
      success: true,
      message: 'Mutasi stok berhasil dicatat',
      data,
    });
  }

  async function getRingkasan(req, res) {
    const data = await mutasiService.ringkasanStok();
    res.status(200).json({
      success: true,
      message: 'Ringkasan stok berhasil diambil',
      data,
    });
  }

  return { getSemua, getDetail, catatMutasi, getRingkasan };
}

module.exports = { buatMutasiController };
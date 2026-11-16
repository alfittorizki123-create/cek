const express = require('express');
const validate = require('../middlewares/validate');
const { authenticate, authorize } = require('../middlewares/auth');
const { tambahBahanSchema, ubahBahanSchema } = require('../validations/bahanValidation');

function buatBahanRoutes(bahanController) {
  const router = express.Router();

  // Semua wajib login
  router.use(authenticate);

  // Karyawan & Pemilik boleh lihat
  router.get('/', bahanController.getSemua);
  router.get('/:id', bahanController.getDetail);

  // Khusus Pemilik: tambah, ubah, hapus master bahan
  router.post('/', authorize(['pemilik']), validate(tambahBahanSchema), bahanController.buatBaru);
  router.patch('/:id', authorize(['pemilik']), validate(ubahBahanSchema), bahanController.perbarui);
  router.delete('/:id', authorize(['pemilik']), bahanController.hapus);

  return router;
}

module.exports = { buatBahanRoutes };
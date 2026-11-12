const express = require('express');

function buatBahanRoutes(bahanController) {
  const router = express.Router();

  router.get('/', bahanController.getSemua);
  router.post('/', bahanController.buatBaru);
  router.get('/:id', bahanController.getDetail);
  router.patch('/:id', bahanController.perbarui);
  router.delete('/:id', bahanController.hapus);

  return router;
}

module.exports = { buatBahanRoutes };
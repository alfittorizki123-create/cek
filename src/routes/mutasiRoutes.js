const express = require('express');

function buatMutasiRoutes(mutasiController) {
  const router = express.Router();

  router.get('/', mutasiController.getSemua);
  router.post('/', mutasiController.catatMutasi);
  router.get('/:id', mutasiController.getDetail);

  return router;
}

module.exports = { buatMutasiRoutes };
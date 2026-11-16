const express = require('express');
const { authenticate } = require('../middlewares/auth');

function buatMutasiRoutes(mutasiController) {
  const router = express.Router();

  router.use(authenticate);

  router.get('/', mutasiController.getSemua);
  router.post('/', mutasiController.catatMutasi);
  router.get('/:id', mutasiController.getDetail);

  return router;
}

module.exports = { buatMutasiRoutes };
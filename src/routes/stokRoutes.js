const express = require('express');
const { authenticate } = require('../middlewares/auth');

function buatStokRoutes(mutasiController) {
  const router = express.Router();

  router.use(authenticate);

  router.get('/ringkasan', mutasiController.getRingkasan);

  return router;
}

module.exports = { buatStokRoutes };
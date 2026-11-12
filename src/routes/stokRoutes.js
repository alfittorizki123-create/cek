const express = require('express');

function buatStokRoutes(mutasiController) {
  const router = express.Router();

  router.get('/ringkasan', mutasiController.getRingkasan);

  return router;
}

module.exports = { buatStokRoutes };
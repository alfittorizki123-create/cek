const express = require('express');
const { buatMemoryStore } = require('./data/memoryStore');
const { buatBahanService } = require('./services/bahanService');
const { buatBahanController } = require('./controllers/bahanController');
const { buatBahanRoutes } = require('./routes/bahanRoutes');
const { buatMutasiService } = require('./services/mutasiService');
const { buatMutasiController } = require('./controllers/mutasiController');
const { buatMutasiRoutes } = require('./routes/mutasiRoutes');
const { buatStokRoutes } = require('./routes/stokRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();
const store = buatMemoryStore();

const bahanService = buatBahanService(store);
const bahanController = buatBahanController(bahanService);

const mutasiService = buatMutasiService(store);
const mutasiController = buatMutasiController(mutasiService);

app.use(express.json());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'StokSegar API aktif',
    data: {
      versi: 'v1',
      lingkungan: process.env.NODE_ENV || 'development',
    },
  });
});

app.use('/api/v1/bahan', buatBahanRoutes(bahanController));
app.use('/api/v1/mutasi', buatMutasiRoutes(mutasiController));
app.use('/api/v1/stok', buatStokRoutes(mutasiController));

// Wajib dipasang PALING AKHIR setelah semua route
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
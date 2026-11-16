const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const prisma = require('./db/prisma');
const { buatAuthService } = require('./services/authService');
const { buatAuthController } = require('./controllers/authController');
const { buatAuthRoutes } = require('./routes/authRoutes');
const { buatBahanService } = require('./services/bahanService');
const { buatBahanController } = require('./controllers/bahanController');
const { buatBahanRoutes } = require('./routes/bahanRoutes');
const { buatMutasiService } = require('./services/mutasiService');
const { buatMutasiController } = require('./controllers/mutasiController');
const { buatMutasiRoutes } = require('./routes/mutasiRoutes');
const { buatStokRoutes } = require('./routes/stokRoutes');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();

const bahanService = buatBahanService(prisma);
const bahanController = buatBahanController(bahanService);

const mutasiService = buatMutasiService(prisma);
const mutasiController = buatMutasiController(mutasiService);

const authService = buatAuthService(prisma);
const authController = buatAuthController(authService);

// Header keamanan HTTP
app.use(helmet());

// Izinkan request lintas domain
app.use(cors());

// Batasi request API menjadi 100 kali per IP setiap 15 menit
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Terlalu banyak permintaan. Coba lagi nanti.',
      details: [],
    },
  },
});

app.use('/api', apiLimiter);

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

app.use('/api/v1/auth', buatAuthRoutes(authController));
app.use('/api/v1/bahan', buatBahanRoutes(bahanController));
app.use('/api/v1/mutasi', buatMutasiRoutes(mutasiController));
app.use('/api/v1/stok', buatStokRoutes(mutasiController));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
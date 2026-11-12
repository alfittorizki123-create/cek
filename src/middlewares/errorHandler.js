const AppError = require('../errors/AppError');

// Menangkap URL yang tidak cocok dengan route mana pun (404)
function notFoundHandler(req, res, next) {
  next(new AppError(404, 'RESOURCE_NOT_FOUND', `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
}

// Middleware error terpusat: wajib 4 parameter (err, req, res, next)
function errorHandler(err, req, res, next) {
  // Tangani JSON cacat dari express.json()
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Format JSON pada request body tidak valid',
        details: [],
      },
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
      },
    });
  }

  console.error('[UNEXPECTED_ERROR]', err);
  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'Terjadi kesalahan internal pada server',
      details: [],
    },
  });
}

module.exports = { notFoundHandler, errorHandler };
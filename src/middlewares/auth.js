const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

function authenticate(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Token otentikasi tidak ditemukan'));
  }

  const token = authHeader.split(' ')[1];
  const secret = process.env.JWT_SECRET || 'rahasia_default';

  try {
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch (error) {
    return next(new AppError(401, 'UNAUTHORIZED', 'Token tidak valid atau telah kedaluwarsa'));
  }
}

function authorize(rolesDiizinkan = []) {
  return (req, res, next) => {
    if (!req.user || !rolesDiizinkan.includes(req.user.role)) {
      return next(
        new AppError(
          403,
          'FORBIDDEN',
          `Akses ditolak: role '${req.user ? req.user.role : 'tamu'}' tidak memiliki izin`
        )
      );
    }
    next();
  };
}

module.exports = { authenticate, authorize };
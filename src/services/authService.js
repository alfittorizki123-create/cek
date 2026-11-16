const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../errors/AppError');

function buatAuthService(prisma) {
  async function login(email, password) {
    const user = await prisma.user.findUnique({
      where: { email: String(email).trim().toLowerCase() },
    });

    if (!user) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah');
    }

    const passwordCocok = await bcrypt.compare(password, user.password);
    if (!passwordCocok) {
      throw new AppError(401, 'INVALID_CREDENTIALS', 'Email atau password salah');
    }

    const secret = process.env.JWT_SECRET || 'rahasia_default';
    const payloadToken = {
      id: user.id,
      nama: user.nama,
      email: user.email,
      role: user.role,
    };

    // Token berlaku selama 1 hari (24h)
    const token = jwt.sign(payloadToken, secret, { expiresIn: '24h' });

    return {
      token,
      user: payloadToken,
    };
  }

  return { login };
}

module.exports = { buatAuthService };
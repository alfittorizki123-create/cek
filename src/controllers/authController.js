function buatAuthController(authService) {
  async function login(req, res) {
    const { email, password } = req.body;
    const hasil = await authService.login(email, password);

    res.status(200).json({
      success: true,
      message: 'Login berhasil',
      data: hasil,
    });
  }

  return { login };
}

module.exports = { buatAuthController };
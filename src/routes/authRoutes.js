const express = require('express');
const validate = require('../middlewares/validate');
const { loginSchema } = require('../validations/authValidation');

function buatAuthRoutes(authController) {
  const router = express.Router();

  router.post('/login', validate(loginSchema), authController.login);

  return router;
}

module.exports = { buatAuthRoutes };
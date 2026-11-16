const Joi = require('joi');

const loginSchema = Joi.object({
  email: Joi.string().trim().email().required().messages({
    'string.email': 'Format email tidak valid',
    'any.required': 'Field email wajib diisi',
  }),
  password: Joi.string().min(6).required().messages({
    'string.min': 'Password minimal 6 karakter',
    'any.required': 'Field password wajib diisi',
  }),
});

module.exports = { loginSchema };
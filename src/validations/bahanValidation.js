const Joi = require('joi');

const tambahBahanSchema = Joi.object({
  nama: Joi.string().trim().min(2).max(50).required().messages({
    'string.base': 'Field nama harus berupa teks',
    'string.empty': 'Field nama tidak boleh kosong',
    'string.min': 'Field nama minimal 2 karakter',
    'any.required': 'Field nama wajib diisi',
  }),
  satuan: Joi.string().trim().min(1).max(20).default('kg'),
  batas_simpan_hari: Joi.number().integer().positive().default(3),
  batas_stok_minim: Joi.number().positive().default(1.0),
});

const ubahBahanSchema = Joi.object({
  nama: Joi.string().trim().min(2).max(50),
  satuan: Joi.string().trim().min(1).max(20),
  batas_simpan_hari: Joi.number().integer().positive(),
  batas_stok_minim: Joi.number().positive(),
}).min(1);

module.exports = { tambahBahanSchema, ubahBahanSchema };
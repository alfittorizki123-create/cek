const AppError = require('../errors/AppError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((d) => d.message);
      return next(new AppError(400, 'VALIDATION_ERROR', 'Validasi input gagal', details));
    }

    req[source] = value;
    next();
  };
}

module.exports = validate;
const mongoose = require('mongoose');

const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Route not found: ${req.method} ${req.originalUrl}`));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  let message = err.message || 'Server error';

  if (err instanceof mongoose.Error.CastError) {
    statusCode = 404;
    message = 'Resource not found';
  }

  if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = Object.values(err.errors).map((error) => error.message).join(', ');
  }

  if (err && err.code === 11000) {
    statusCode = 409;
    message = 'Duplicate value';
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = { notFound, errorHandler };

import AppError from '../utils/AppError.js';

const handleCastError = (err) =>
  new AppError(`Invalid value for field '${err.path}': ${err.value}`, 400);

const handleDuplicateKeyError = (err) => {
  const field = Object.keys(err.keyValue)[0];
  return new AppError(`Duplicate value for field '${field}'. Please use a different value.`, 409);
};

const handleValidationError = (err) => {
  const messages = Object.values(err.errors).map((e) => e.message);
  return new AppError(`Validation failed: ${messages.join('.')}`, 422);
};

const sendDevError = (err, res) =>
  res.status(err.statusCode).json({
    status: err.status,
    message: err.message,
    stack: err.stack,
    error: err,
  });

const sendProdError = (err, res) => {
  if (err.isOperational) {
    return res.status(err.statusCode).json({ status: err.status, message: err.message });
  }
  console.error('UNHANDLED ERROR 💥', err);
  return res.status(500).json({ status: 'error', message: 'Something went wrong. Please try again later.' });
};

const errorHandler = (err, req, res, _next) => {
  err.statusCode = err.statusCode || 500;
  err.status     = err.status     || 'error';

  if (process.env.NODE_ENV === 'development') {
    return sendDevError(err, res);
  }

  let error = { ...err, message: err.message, name: err.name };

  if (error.name === 'CastError')              
    error = handleCastError(error);
  if (error.code === 11000)                    
    error = handleDuplicateKeyError(error);
  if (error.name === 'ValidationError')        
    error = handleValidationError(error);

  sendProdError(error, res);
};

export default errorHandler;

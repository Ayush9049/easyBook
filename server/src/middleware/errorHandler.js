export default function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let code = typeof err.code === 'string' ? err.code : undefined;

  if (err.code === 11000) {
    statusCode = 409;
    message = 'This bay is already reserved for the selected date and time slot.';
    code = undefined;
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format.';
  }

  res.status(statusCode).json({
    success: false,
    ...(code ? { code } : {}),
    message,
  });
}

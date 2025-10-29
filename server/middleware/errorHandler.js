const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  // Always send JSON response, even for errors
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'حدث خطأ في الخادم',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

export default errorHandler;
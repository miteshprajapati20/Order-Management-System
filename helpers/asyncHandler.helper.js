const asyncHandler = (requestHandler) => async (req, res, next) => {
  try {
    await requestHandler(req, res, next);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      success: error.success,
      message: error.message,
      errors: error.errors,
    });
  }
};
module.exports = { asyncHandler };

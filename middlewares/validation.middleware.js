const { z } = require("zod");

exports.validateData = (schema) => {
  return (req, res, next) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        const errorMessages = error.errors.map((err) => ({
          [err.path[0]]: `${err.message}`,
        }));
        return res.status(400).json({ success: false, messages: errorMessages });
      } else {
        res
          .status(500)
          .json({ error: error.message || "Internal Server Error" });
      }
    }
  };
};

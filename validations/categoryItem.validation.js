const { z } = require("zod");

exports.createCategoryItemSchema = z.object({
  name: z.string({ required_error: "Name is required" }),
  description: z.string({ required_error: "Description is required" }),
  price: z
    .string({ required_error: "Price is required" })
    .refine((val) => !isNaN(val) && isFinite(val), "Price must be a number"),
  categoryId: z.string({ required_error: "Category ID is required" }),
  isAvailable: z
    .string()
    .refine((value) => value === "true" || value === "false", {
      message: "Value must be a boolean",
    })
    .transform((value) => value === "true"),
});

exports.updateCategoryItemSchema = z.object({
  name: z.string({ required_error: "Name is required" }),
  description: z.string({ required_error: "Description is required" }),
  price: z
    .string({ required_error: "Price is required" })
    .refine((val) => !isNaN(val) && isFinite(val), "Price must be a number"),
  categoryId: z.string({ required_error: "Category ID is required" }),
  isAvailable: z
    .string()
    .refine((value) => value === "true" || value === "false", {
      message: "Value must be a boolean",
    })
    .transform((value) => value === "true"),
});

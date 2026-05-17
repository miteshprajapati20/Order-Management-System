const { z } = require("zod");

exports.registerUserSchema = z.object({
  firstName: z.string({ required_error: "First Name is required" }),
  lastName: z.string({ required_error: "Last Name is required" }),
  email: z
    .string({ required_error: "Email is required" })
    .email("Invalid Email"),
  password: z
    .string({ required_error: "Password is required" })
    .min(6, "Password  must be at least 6 characters")
    .max(20, "Password must be at most 20 characters"),
  confirmPassword: z
    .string({ required_error: "Confirm Password is required" })
    .min(6, "Password  must be at least 6 characters")
    .max(20, "Password must be at most 20 characters"),
  phoneNo: z
    .string({
      required_error: "Phone Number is required",
    })
    .length(10),
  address: z.string({ required_error: "Address is required" }),
});

exports.loginUserSchema = z.object({
  email: z
    .string({ required_error: "Email is required" })
    .email("Invalid Email"),
  password: z
    .string({ required_error: "Password is required" })
    .min(6, "Password  must be at least 6 characters")
    .max(20, "Password must be at most 20 characters"),
});

exports.resetPasswordSchema = z
  .object({
    password: z
      .string({ required_error: "Password is required" })
      .min(6, "Password  must be at least 6 characters")
      .max(20, "Password must be at most 20 characters"),
    confirmPassword: z
      .string({ required_error: "Confirm Password is required" })
      .min(6, "Password  must be at least 6 characters")
      .max(20, "Password must be at most 20 characters"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

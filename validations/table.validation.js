const { z } = require("zod");

exports.createTableSchema = z.object({
  tableNo: z
    .string({
      required_error: "Please Enter Table Number",
      invalid_type_error: "Please Enter valid Number",
    })
    .min(1,{ required_error: "Table Number is required" }),
  capacity: z
    .number({
      required_error: "Please Enter Capacity",
      invalid_type_error: "Please Enter valid Number",
    })
    .int({ required_error: "Capacity is required" }),
});

exports.updateTableSchema = z.object({
  tableNo: z.number({
    required_error: "Please Enter Table Number",
    invalid_type_error: "Please Enter valid Number",
  }).int().optional(),
  capacity: z
    .number({
      required_error: "Please Enter Capacity",
      invalid_type_error: "Please Enter valid Number",
    })
    .int()
    .optional(),
  isAvailable: z.boolean().optional(),
});

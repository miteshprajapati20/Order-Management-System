const { z } = require("zod");

exports.createOrderSchema = z.object({
  userId: z.number({required_error:"user id required"}),
  tableId: z.number({required_error:'table id required'}),
  total: z.number().int({ required_error: "Total is required" }),
  orderItems: z
    .array(
      z.object({
        item_id: z.number().int({ required_error: "Item ID is required" }),
        type_id: z.number({required_error:"Type ID is required"}).int({ required_error: "Type ID is required" }).nullable(),
        quantity: z.number().int().min(1, "Quantity must be at least 1"),
        price: z.number().int({ required_error: "Price is required" }),
      })
    )
    .nonempty({ message: "At least one order item is required" }),
});

exports.updateOrderSchema = z.object({
  total: z.number().int().optional(),
  status: z.enum(["0","1","-1"]).default("0"),
  completeTime: z.date().optional(),
});

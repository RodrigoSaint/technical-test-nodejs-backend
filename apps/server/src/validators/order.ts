import { z } from "zod";

export const createOrderSchema = z.object({
	customerId: z.number().int().positive("Customer ID must be a positive integer"),
	orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Order date must be in YYYY-MM-DD format").optional(),
	totalAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Total amount must be a valid decimal with up to 2 decimal places").optional(),
});

export const updateOrderSchema = z.object({
	customerId: z.number().int().positive("Customer ID must be a positive integer").optional(),
	orderDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Order date must be in YYYY-MM-DD format").optional(),
	totalAmount: z.string().regex(/^\d+(\.\d{1,2})?$/, "Total amount must be a valid decimal with up to 2 decimal places").optional(),
}).refine((data) => Object.keys(data).length > 0, {
	message: "At least one field must be provided",
});

export const orderParamSchema = z.object({
	id: z.string().regex(/^\d+$/, "Invalid order ID").transform(Number),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type UpdateOrderInput = z.infer<typeof updateOrderSchema>;
export type OrderParam = z.infer<typeof orderParamSchema>;

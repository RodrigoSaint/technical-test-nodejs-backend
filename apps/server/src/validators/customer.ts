import { z } from "zod";

export const createCustomerSchema = z.object({
	name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less"),
	email: z.email("Invalid email format").max(100, "Email must be 100 characters or less"),
});

export const updateCustomerSchema = z.object({
	name: z.string().min(1, "Name is required").max(100, "Name must be 100 characters or less").optional(),
	email: z.email("Invalid email format").max(100, "Email must be 100 characters or less").optional(),
}).refine((data) => data.name || data.email, {
	message: "At least one field (name or email) must be provided",
});

export const customerParamSchema = z.object({
	id: z.string().regex(/^\d+$/, "Invalid customer ID").transform(Number),
});

export const getAllCustomersSchema = z.object({
	page: z.number().int().positive().default(1),
	limit: z.number().int().positive().max(100).default(10),
	name: z.string().optional(),
	email: z.string().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type CustomerParam = z.infer<typeof customerParamSchema>;
export type GetAllCustomersInput = z.infer<typeof getAllCustomersSchema>;

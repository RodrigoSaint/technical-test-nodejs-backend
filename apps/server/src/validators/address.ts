import { z } from "zod";

export const createAddressSchema = z.object({
	customerId: z.number().int().positive("Customer ID must be a positive integer"),
	type: z.string().max(50, "Type must be 50 characters or less").optional(),
	street: z.string().max(100, "Street must be 100 characters or less").optional(),
	city: z.string().max(50, "City must be 50 characters or less").optional(),
	zip: z.string().max(20, "ZIP must be 20 characters or less").optional(),
	country: z.string().max(50, "Country must be 50 characters or less").optional(),
});

export const updateAddressSchema = z.object({
	customerId: z.number().int().positive("Customer ID must be a positive integer").optional(),
	type: z.string().max(50, "Type must be 50 characters or less").optional(),
	street: z.string().max(100, "Street must be 100 characters or less").optional(),
	city: z.string().max(50, "City must be 50 characters or less").optional(),
	zip: z.string().max(20, "ZIP must be 20 characters or less").optional(),
	country: z.string().max(50, "Country must be 50 characters or less").optional(),
}).refine((data) => Object.keys(data).length > 0, {
	message: "At least one field must be provided",
});

export const addressParamSchema = z.object({
	id: z.string().regex(/^\d+$/, "Invalid address ID").transform(Number),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
export type AddressParam = z.infer<typeof addressParamSchema>;

import type { Context, Next } from "hono";
import { NotFoundError } from "../errors/app-errors.js";

export const errorHandler = async (c: Context, next: Next) => {
	try {
		await next();
	} catch (error) {
		if (error instanceof NotFoundError) {
			return c.json({ error: error.message }, 404);
		}

		console.error("Unexpected error:", error);
		return c.json({ error: "Internal server error" }, 500);
	}
};

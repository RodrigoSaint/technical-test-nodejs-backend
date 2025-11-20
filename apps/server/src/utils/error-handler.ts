import type { Context, Next } from "hono";
import { NotFoundError } from "../errors/app-errors";
import logger from "./logger";

export const errorHandler = async (c: Context, next: Next) => {
	try {
		await next();
	} catch (error) {
		if (error instanceof NotFoundError) {
			return c.json({ error: error.message }, 404);
		}

		logger.error("Unexpected error:", error);
		return c.json({ error: "Internal server error" }, 500);
	}
};

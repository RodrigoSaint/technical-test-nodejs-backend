import type { Context } from "hono";
import { NotFoundError } from "../errors/app-errors";
import logger from "../utils/logger";
import type { BlankEnv, HTTPResponseError } from "hono/types";

export const errorHandlerMiddleware = async (error: Error | HTTPResponseError, c: Context<BlankEnv, any, {}>) => {
	console.log("Error happening")
	if (error instanceof NotFoundError) {
		return c.json({ error: error.message }, 404);
	}

	logger.error("Unexpected error:", error);
	return c.json({ error: "Internal server error" }, 500);
};

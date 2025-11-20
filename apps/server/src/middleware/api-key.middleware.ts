import type { Context, Next } from "hono";

export const apiKeyMiddleware = async (c: Context, next: Next) => {
  const apiKey = c.req.header("X-API-Key");
  const validApiKey = process.env.API_KEY;

  if (!validApiKey) {
    throw new Error("API_KEY environment variable is not configured");
  }

  if (!apiKey || apiKey !== validApiKey) {
    return c.json({ error: "Unauthorized - Invalid or missing API key" }, 401);
  }

  await next();
};

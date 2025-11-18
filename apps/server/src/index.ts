import "dotenv/config";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import { customerRouter } from "./routes/customer.routes.js";
import { validateEnvVariables } from "./utils/dependencies.js";

validateEnvVariables();

const app = new Hono();

app.use(logger());

app.get("/healthcheck", (c) => c.text("OK"));

app.route("/customers", customerRouter);

serve(
	{
		fetch: app.fetch,
		port: 3000,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);

import "dotenv/config";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import { customerRouter } from "./routes/customer.routes";
import { agentRouter } from "./routes/agent.routes";
import { validateEnvVariables } from "./utils/dependencies";

validateEnvVariables();

const app = new Hono();

app.use(logger());

app.get("/healthcheck", (c) => c.text("OK"));

app.route("/customers", customerRouter);
app.route("/agents", agentRouter);

serve(
	{
		fetch: app.fetch,
		port: 3000,
	},
	(info) => {
		console.log(`Server is running on http://localhost:${info.port}`);
	},
);

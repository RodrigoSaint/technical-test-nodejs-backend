import "dotenv/config";
import { Hono } from "hono";
import { logger } from "hono/logger";
import { serve } from "@hono/node-server";
import { createNodeWebSocket } from "@hono/node-ws";
import { customerRouter } from "./routes/customer.routes";
import { agentRouter, setAgentWebSocket } from "./routes/agent.routes";
import { validateEnvVariables } from "./utils/dependencies";
import winstonLogger from "./utils/logger";
import { apiKeyMiddleware } from "./middleware/api-key.middleware";
import { errorHandlerMiddleware } from "./middleware/error-handler.middleware";

validateEnvVariables();

const app = new Hono();

const socket = createNodeWebSocket({ app });

app.use(logger());

app.get("/healthcheck", (c) => c.text("OK"));

// Apply API key middleware to all routes except healthcheck
app.use("*", apiKeyMiddleware);

app.route("/customers", customerRouter);
app.route("/agents", agentRouter);

app.onError(errorHandlerMiddleware)

setAgentWebSocket(app, socket)

const server = serve(
	{
		fetch: app.fetch,
		port: 3000,
	},
	(info) => {
		winstonLogger.info(`Server is running on http://localhost:${info.port}`);
	},
);

socket.injectWebSocket(server);

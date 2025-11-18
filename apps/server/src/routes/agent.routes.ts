import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { AiService } from "../services/ai.service";
import { agentQuerySchema } from "../validators/agent";
import { errorHandler } from "../utils/error-handler";

const agentRouter = new Hono();
const aiService = new AiService();

agentRouter.use("*", errorHandler);

agentRouter.post(
	"/query",
	zValidator("json", agentQuerySchema),
	async (c) => {
		const { message } = c.req.valid("json");
		const response = await aiService.sendMessage(message);
		return c.json({ response });
	}
);

export { agentRouter };

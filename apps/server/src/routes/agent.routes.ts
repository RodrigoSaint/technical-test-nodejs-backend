import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { randomUUID } from "crypto";
import { AiService } from "../services/ai.service";
import { agentQuerySchema } from "../validators/agent";
import type { NodeWebSocket } from "@hono/node-ws";
import type { WSContext } from "hono/ws";

const agentRouter = new Hono();
const aiService = new AiService();

const connectionIds = new WeakMap<WSContext, string>();

agentRouter.post(
	"/query",
	zValidator("json", agentQuerySchema),
	async (c) => {
		const { message } = c.req.valid("json");
		const response = await aiService.sendMessage(message);
		return c.json({ response });
	},
);

const setAgentWebSocket = (
	app: Hono,
	socket: NodeWebSocket,
) => {
	app.get(
		"/agents/stream",
		socket.upgradeWebSocket(() => ({
			onOpen: (_event, ws) => {
				const connectionId = randomUUID();
				connectionIds.set(ws, connectionId);
				console.log(`WebSocket connection opened: ${connectionId}`);
			},
			onMessage: async (event, ws) => {
				const connectionId = connectionIds.get(ws);
				console.log(`Message from ${connectionId}:`, event.data.toString().substring(0, 50));

				try {
					const message = event.data.toString();
					const stream = await aiService.streamMessage(message);

					for await (const chunk of stream) {
						const content = chunk.choices[0]?.delta?.content;
						if (content) {
							ws.send(
								JSON.stringify({ type: "answerChunk", content }),
							);
						}
					}

					ws.send(JSON.stringify({ type: "answerComplete" }));
				} catch (error) {
					ws.send(JSON.stringify({
						type: "error",
						message: error instanceof Error
							? error.message
							: "Unknown error",
					}));
				}
			},
			onClose: (_event, ws) => {
				const connectionId = connectionIds.get(ws);
				console.log(`WebSocket connection closed: ${connectionId}`);
				connectionIds.delete(ws);
			},
			onError: (event, ws) => {
				const connectionId = connectionIds.get(ws);
				console.error(`WebSocket error on ${connectionId}:`, event);
			},
		})),
	);
};

export { agentRouter, setAgentWebSocket };

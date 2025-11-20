import { Hono } from "hono";
import { randomUUID } from "crypto";
import { AiService } from "../services/ai.service";
import { CustomerService } from "../services/customer.service";
import { CustomerRepository } from "../repositories/customer.repository";
import type { NodeWebSocket } from "@hono/node-ws";
import type { WSContext } from "hono/ws";
import { OrderRepository } from "@/repositories/order.repository";
import { OrderService } from "@/services/order.service";
import { AddressService } from "@/services/address.service";
import { AddressRepository } from "@/repositories/address.repository";
import logger from "../utils/logger";
import { SqlService } from "@/services/sql.service";

const agentRouter = new Hono();
const customerRepository = new CustomerRepository();
const customerService = new CustomerService(customerRepository);

const orderService = new OrderService(new OrderRepository())
const addressService = new AddressService(new AddressRepository())

const sqlService = new SqlService()

const aiService = new AiService([customerService, orderService, addressService, sqlService]);

const connectionIds = new WeakMap<WSContext, string>();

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
				logger.info(`WebSocket connection opened: ${connectionId}`);
			},
			onMessage: async (event, ws) => {
				const connectionId = connectionIds.get(ws);
				logger.debug(
					`Message from ${connectionId}:`,
					event.data.toString().substring(0, 50),
				);

				try {
					const message = event.data.toString();
					const stream = aiService.stream(
						message,
						connectionId!,
					);

					for await (const event of stream) {
						const content = event.data?.chunk?.content;
						if (
							event.event !== "on_chat_model_stream" || !content
						) {
							continue;
						}

						ws.send(
							JSON.stringify({
								type: "answerChunk",
								content: typeof content === "string"
									? content
									: JSON.stringify(content),
							}),
						);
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
				logger.info(`WebSocket connection closed: ${connectionId}`);
				connectionIds.delete(ws);
			},
			onError: (event, ws) => {
				const connectionId = connectionIds.get(ws);
				logger.error(`WebSocket error on ${connectionId}:`, event);
			},
		})),
	);
};

export { agentRouter, setAgentWebSocket };

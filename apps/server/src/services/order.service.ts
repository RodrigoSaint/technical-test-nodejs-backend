import { OrderRepository } from "../repositories/order.repository";
import type {
	CreateOrderInput,
	UpdateOrderInput,
} from "../validators/order";
import { NotFoundError } from "../errors/app-errors";
import { RegisterTool } from "@/utils/register-tool";
import {
	createOrderSchema,
	orderParamSchema,
	updateOrderSchema,
} from "../validators/order";
import z from "zod";

export class OrderService {
	constructor(private readonly orderRepository: OrderRepository) {}

	@RegisterTool({ description: "Retrieves all orders from the database" })
	async getAllOrders() {
		return this.orderRepository.findAll();
	}

	@RegisterTool({
		description: "Retrieves a single order by its ID",
		schema: orderParamSchema,
	})
	async getOrderById({ id }: { id: number }) {
		const order = await this.orderRepository.findById(id);

		if (!order) throw new NotFoundError("Order not found");
		return order;
	}

	@RegisterTool({
		description: "Retrieves all orders for a specific customer by customer ID",
		schema: z.object({
			customerId: z.string().regex(/^\d+$/, "Invalid customer ID").transform(Number),
		}),
	})
	async getOrdersByCustomerId({ customerId }: { customerId: number }) {
		return this.orderRepository.findByCustomerId(customerId);
	}

	@RegisterTool({
		description: "Creates a new order with the provided information",
		schema: createOrderSchema,
	})
	async createOrder(data: CreateOrderInput) {
		return this.orderRepository.create(data);
	}

	@RegisterTool({
		description: "Updates an existing order's information by its ID",
		schema: orderParamSchema.merge(
			z.object({ data: updateOrderSchema }),
		),
	})
	async updateOrder(
		{ id, data }: { id: number; data: UpdateOrderInput },
	) {
		const order = await this.orderRepository.update(id, data);

		if (!order) throw new NotFoundError("Order not found");
		return order;
	}

	@RegisterTool({
		description: "Deletes an order from the database by its ID",
		schema: orderParamSchema,
	})
	async deleteOrder({ id }: { id: number }) {
		const order = await this.orderRepository.delete(id);

		if (!order) throw new NotFoundError("Order not found");
		return order;
	}
}

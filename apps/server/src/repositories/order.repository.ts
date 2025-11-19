import { db } from "@techinical-test-nodejs-backend/db";
import { ordersTable } from "@techinical-test-nodejs-backend/db/schema";
import { eq } from "drizzle-orm";
import type { CreateOrderInput, UpdateOrderInput } from "../validators/order";

export class OrderRepository {
	async findAll() {
		return db.select().from(ordersTable);
	}

	async findById(id: number) {
		const [order] = await db
			.select()
			.from(ordersTable)
			.where(eq(ordersTable.id, id));

		return order || null;
	}

	async findByCustomerId(customerId: number) {
		return db
			.select()
			.from(ordersTable)
			.where(eq(ordersTable.customerId, customerId));
	}

	async create(data: CreateOrderInput) {
		const [order] = await db
			.insert(ordersTable)
			.values(data)
			.returning();

		return order;
	}

	async update(id: number, data: UpdateOrderInput) {
		const [order] = await db
			.update(ordersTable)
			.set(data)
			.where(eq(ordersTable.id, id))
			.returning();

		return order || null;
	}

	async delete(id: number) {
		const [order] = await db
			.delete(ordersTable)
			.where(eq(ordersTable.id, id))
			.returning();

		return order || null;
	}
}

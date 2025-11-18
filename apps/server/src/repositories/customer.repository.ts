import { db } from "@techinical-test-nodejs-backend/db";
import { customerTable } from "@techinical-test-nodejs-backend/db/schema";
import { eq } from "drizzle-orm";
import type { CreateCustomerInput, UpdateCustomerInput } from "../validators/customer.js";

export class CustomerRepository {
	async findAll() {
		return await db.select().from(customerTable);
	}

	async findById(id: number) {
		const [customer] = await db
			.select()
			.from(customerTable)
			.where(eq(customerTable.id, id));

		return customer || null;
	}

	async create(data: CreateCustomerInput) {
		const [customer] = await db
			.insert(customerTable)
			.values(data)
			.returning();

		return customer;
	}

	async update(id: number, data: UpdateCustomerInput) {
		const [customer] = await db
			.update(customerTable)
			.set(data)
			.where(eq(customerTable.id, id))
			.returning();

		return customer || null;
	}

	async delete(id: number) {
		const [customer] = await db
			.delete(customerTable)
			.where(eq(customerTable.id, id))
			.returning();

		return customer || null;
	}
}

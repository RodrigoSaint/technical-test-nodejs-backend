import { db } from "@techinical-test-nodejs-backend/db";
import { customerTable } from "@techinical-test-nodejs-backend/db/schema";
import { eq, ilike, and } from "drizzle-orm";
import type { CreateCustomerInput, UpdateCustomerInput, GetAllCustomersInput } from "../validators/customer";

export class CustomerRepository {
	async findAll(params?: GetAllCustomersInput) {
		const { page = 1, limit = 10, name, email } = params || {};

		const conditions = [];
		if (name) {
			conditions.push(ilike(customerTable.name, `%${name}%`));
		}
		if (email) {
			conditions.push(ilike(customerTable.email, `%${email}%`));
		}

		const offset = (page - 1) * limit;

		let query = db.select().from(customerTable);

		if (conditions.length > 0) {
			query = query.where(and(...conditions));
		}

		return query.limit(limit).offset(offset);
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

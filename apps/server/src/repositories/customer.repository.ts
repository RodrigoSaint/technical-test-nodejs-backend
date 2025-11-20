import { db } from "@techinical-test-nodejs-backend/db";
import { customerTable } from "@techinical-test-nodejs-backend/db/schema";
import { eq, ilike, and, count } from "drizzle-orm";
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

		const query = db.select().from(customerTable).$dynamic();
		const countQuery = db.select({ count: count() }).from(customerTable).$dynamic();

		if (conditions.length > 0) {
			const whereCondition = and(...conditions);
			const [items, totalResult] = await Promise.all([
				query.where(whereCondition!).limit(limit).offset(offset),
				countQuery.where(whereCondition!)
			]);

			const total = totalResult[0]?.count || 0;
			const totalPages = Math.ceil(total / limit);

			return {
				items,
				total,
				page,
				totalPages,
				limit
			};
		}

		const [items, totalResult] = await Promise.all([
			query.limit(limit).offset(offset),
			countQuery
		]);

		const total = totalResult[0]?.count || 0;
		const totalPages = Math.ceil(total / limit);

		return {
			items,
			total,
			page,
			totalPages,
			limit
		};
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

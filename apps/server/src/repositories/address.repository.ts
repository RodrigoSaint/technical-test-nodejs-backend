import { db } from "@techinical-test-nodejs-backend/db";
import { addressTable } from "@techinical-test-nodejs-backend/db/schema";
import { eq } from "drizzle-orm";
import type { CreateAddressInput, UpdateAddressInput } from "../validators/address";

export class AddressRepository {
	async findAll() {
		return db.select().from(addressTable);
	}

	async findById(id: number) {
		const [address] = await db
			.select()
			.from(addressTable)
			.where(eq(addressTable.id, id));

		return address || null;
	}

	async findByCustomerId(customerId: number) {
		return db
			.select()
			.from(addressTable)
			.where(eq(addressTable.customerId, customerId));
	}

	async create(data: CreateAddressInput) {
		const [address] = await db
			.insert(addressTable)
			.values(data)
			.returning();

		return address;
	}

	async update(id: number, data: UpdateAddressInput) {
		const [address] = await db
			.update(addressTable)
			.set(data)
			.where(eq(addressTable.id, id))
			.returning();

		return address || null;
	}

	async delete(id: number) {
		const [address] = await db
			.delete(addressTable)
			.where(eq(addressTable.id, id))
			.returning();

		return address || null;
	}
}

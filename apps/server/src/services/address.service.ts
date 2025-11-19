import { AddressRepository } from "../repositories/address.repository";
import type {
	CreateAddressInput,
	UpdateAddressInput,
} from "../validators/address";
import { NotFoundError } from "../errors/app-errors";
import { RegisterTool } from "@/utils/register-tool";
import {
	createAddressSchema,
	addressParamSchema,
	updateAddressSchema,
} from "../validators/address";
import z from "zod";

export class AddressService {
	constructor(private readonly addressRepository: AddressRepository) {}

	@RegisterTool({ description: "Retrieves all addresses from the database" })
	async getAllAddresses() {
		return this.addressRepository.findAll();
	}

	@RegisterTool({
		description: "Retrieves a single address by its ID",
		schema: addressParamSchema,
	})
	async getAddressById({ id }: { id: number }) {
		const address = await this.addressRepository.findById(id);

		if (!address) throw new NotFoundError("Address not found");
		return address;
	}

	@RegisterTool({
		description: "Retrieves all addresses for a specific customer by customer ID",
		schema: z.object({
			customerId: z.string().regex(/^\d+$/, "Invalid customer ID").transform(Number),
		}),
	})
	async getAddressesByCustomerId({ customerId }: { customerId: number }) {
		return this.addressRepository.findByCustomerId(customerId);
	}

	@RegisterTool({
		description: "Creates a new address with the provided information",
		schema: createAddressSchema,
	})
	async createAddress(data: CreateAddressInput) {
		return this.addressRepository.create(data);
	}

	@RegisterTool({
		description: "Updates an existing address's information by its ID",
		schema: addressParamSchema.merge(
			z.object({ data: updateAddressSchema }),
		),
	})
	async updateAddress(
		{ id, data }: { id: number; data: UpdateAddressInput },
	) {
		const address = await this.addressRepository.update(id, data);

		if (!address) throw new NotFoundError("Address not found");
		return address;
	}

	@RegisterTool({
		description: "Deletes an address from the database by its ID",
		schema: addressParamSchema,
	})
	async deleteAddress({ id }: { id: number }) {
		const address = await this.addressRepository.delete(id);

		if (!address) throw new NotFoundError("Address not found");
		return address;
	}
}

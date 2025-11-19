import { CustomerRepository } from "../repositories/customer.repository";
import type {
	CreateCustomerInput,
	UpdateCustomerInput,
} from "../validators/customer";
import { NotFoundError } from "../errors/app-errors";
import {
	getAllToolsMetadata,
	getToolMetadata,
	RegisterTool,
	type ToolMetadata,
} from "@/utils/register-tool";
import {
	createCustomerSchema,
	customerParamSchema,
	updateCustomerSchema,
} from "../validators/customer";
import z from "zod";

export class CustomerService {
	constructor(private readonly customerRepository: CustomerRepository) {}

	@RegisterTool({ description: "Retrieves all customers from the database" })
	async getAllCustomers() {
		return await this.customerRepository.findAll();
	}

	@RegisterTool({
		description: "Retrieves a single customer by their ID",
		schema: customerParamSchema,
	})
	async getCustomerById({ id }: { id: number }) {
		const customer = await this.customerRepository.findById(id);

		if (!customer) throw new NotFoundError("Customer not found");
		return customer;
	}

	@RegisterTool({
		description: "Creates a new customer with the provided information",
		schema: createCustomerSchema,
	})
	async createCustomer(data: CreateCustomerInput) {
		return await this.customerRepository.create(data);
	}

	@RegisterTool({
		description: "Updates an existing customer's information by their ID",
		schema: customerParamSchema.merge(
			z.object({ data: updateCustomerSchema }),
		),
	})
	async updateCustomer(
		{ id, data }: { id: number; data: UpdateCustomerInput },
	) {
		const customer = await this.customerRepository.update(id, data);

		if (!customer) throw new NotFoundError("Customer not found");
		return customer;
	}

	@RegisterTool({
		description: "Deletes a customer from the database by their ID",
		schema: customerParamSchema,
	})
	async deleteCustomer({ id }: { id: number }) {
		const customer = await this.customerRepository.delete(id);

		if (!customer) throw new NotFoundError("Customer not found");
		return customer;
	}

	/**
	 * Gets metadata for a specific tool/method by name
	 * @param methodName The name of the method to get metadata for
	 * @returns ToolMetadata or undefined if not found
	 */
	static getToolMetadata(methodName: string): ToolMetadata | undefined {
		return getToolMetadata(CustomerService, methodName);
	}

	/**
	 * Gets metadata for all registered tools/methods
	 * @returns Array of ToolMetadata for all decorated methods
	 */
	static getAllToolsMetadata(): ToolMetadata[] {
		return getAllToolsMetadata(CustomerService);
	}
}

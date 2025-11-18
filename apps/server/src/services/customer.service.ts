import { CustomerRepository } from "../repositories/customer.repository.js";
import type { CreateCustomerInput, UpdateCustomerInput } from "../validators/customer.js";
import { NotFoundError } from "../errors/app-errors.js";

export class CustomerService {
	constructor(private readonly customerRepository: CustomerRepository) {}

	async getAllCustomers() {
		return await this.customerRepository.findAll();
	}

	async getCustomerById(id: number) {
		const customer = await this.customerRepository.findById(id);

		if (!customer) {
			throw new NotFoundError("Customer not found");
		}

		return customer;
	}

	async createCustomer(data: CreateCustomerInput) {
		return await this.customerRepository.create(data);
	}

	async updateCustomer(id: number, data: UpdateCustomerInput) {
		const customer = await this.customerRepository.update(id, data);

		if (!customer) {
			throw new NotFoundError("Customer not found");
		}

		return customer;
	}

	async deleteCustomer(id: number) {
		const customer = await this.customerRepository.delete(id);

		if (!customer) {
			throw new NotFoundError("Customer not found");
		}

		return customer;
	}
}

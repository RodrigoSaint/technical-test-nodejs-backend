import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { CustomerService } from './customer.service';
import { NotFoundError } from '../errors/app-errors';
import type { CreateCustomerInput, UpdateCustomerInput, GetAllCustomersInput } from '../validators/customer';

vi.mock('../repositories/customer.repository');

type MockRepository = {
	findAll: Mock;
	findById: Mock;
	create: Mock;
	update: Mock;
	delete: Mock;
};

describe('CustomerService', () => {
	let service: CustomerService;
	let mockRepository: MockRepository;

	beforeEach(() => {
		mockRepository = {
			findAll: vi.fn(),
			findById: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
		};
		service = new CustomerService(mockRepository);
	});

	describe('getAllCustomers', () => {
		it('should return all customers with default pagination', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
				{ id: 2, name: 'Jane Smith', email: 'jane@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10 };

			mockRepository.findAll.mockResolvedValue(mockCustomers);

			const result = await service.getAllCustomers(params);

			expect(mockRepository.findAll).toHaveBeenCalledWith(params);
			expect(result).toEqual(mockCustomers);
		});

		it('should return customers with custom pagination', async () => {
			const mockCustomers = [
				{ id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
			];

			const params: GetAllCustomersInput = { page: 2, limit: 5 };

			mockRepository.findAll.mockResolvedValue(mockCustomers);

			const result = await service.getAllCustomers(params);

			expect(mockRepository.findAll).toHaveBeenCalledWith(params);
			expect(result).toEqual(mockCustomers);
		});

		it('should filter customers by name', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10, name: 'John' };

			mockRepository.findAll.mockResolvedValue(mockCustomers);

			const result = await service.getAllCustomers(params);

			expect(mockRepository.findAll).toHaveBeenCalledWith(params);
			expect(result).toEqual(mockCustomers);
		});

		it('should filter customers by email', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10, email: 'john@' };

			mockRepository.findAll.mockResolvedValue(mockCustomers);

			const result = await service.getAllCustomers(params);

			expect(mockRepository.findAll).toHaveBeenCalledWith(params);
			expect(result).toEqual(mockCustomers);
		});
	});

	describe('getCustomerById', () => {
		it('should return a customer when found', async () => {
			const mockCustomer = { id: 1, name: 'John Doe', email: 'john@example.com' };

			mockRepository.findById.mockResolvedValue(mockCustomer);

			const result = await service.getCustomerById({ id: 1 });

			expect(mockRepository.findById).toHaveBeenCalledWith(1);
			expect(result).toEqual(mockCustomer);
		});

		it('should throw NotFoundError when customer not found', async () => {
			mockRepository.findById.mockResolvedValue(null);

			await expect(service.getCustomerById({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.getCustomerById({ id: 999 })).rejects.toThrow('Customer not found');
		});
	});

	describe('createCustomer', () => {
		it('should create and return a new customer', async () => {
			const newCustomer: CreateCustomerInput = {
				name: 'Alice Wonder',
				email: 'alice@example.com',
			};

			const createdCustomer = { id: 3, ...newCustomer };

			mockRepository.create.mockResolvedValue(createdCustomer);

			const result = await service.createCustomer(newCustomer);

			expect(mockRepository.create).toHaveBeenCalledWith(newCustomer);
			expect(result).toEqual(createdCustomer);
		});
	});

	describe('updateCustomer', () => {
		it('should update and return the customer when found', async () => {
			const updateData: UpdateCustomerInput = {
				name: 'John Updated',
				email: 'john.updated@example.com',
			};

			const updatedCustomer = { id: 1, ...updateData };

			mockRepository.update.mockResolvedValue(updatedCustomer);

			const result = await service.updateCustomer({ id: 1, data: updateData });

			expect(mockRepository.update).toHaveBeenCalledWith(1, updateData);
			expect(result).toEqual(updatedCustomer);
		});

		it('should throw NotFoundError when customer not found', async () => {
			const updateData: UpdateCustomerInput = { name: 'John Updated' };

			mockRepository.update.mockResolvedValue(null);

			await expect(service.updateCustomer({ id: 999, data: updateData })).rejects.toThrow(NotFoundError);
			await expect(service.updateCustomer({ id: 999, data: updateData })).rejects.toThrow('Customer not found');
		});
	});

	describe('deleteCustomer', () => {
		it('should delete and return the customer when found', async () => {
			const deletedCustomer = { id: 1, name: 'John Doe', email: 'john@example.com' };

			mockRepository.delete.mockResolvedValue(deletedCustomer);

			const result = await service.deleteCustomer({ id: 1 });

			expect(mockRepository.delete).toHaveBeenCalledWith(1);
			expect(result).toEqual(deletedCustomer);
		});

		it('should throw NotFoundError when customer not found', async () => {
			mockRepository.delete.mockResolvedValue(null);

			await expect(service.deleteCustomer({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.deleteCustomer({ id: 999 })).rejects.toThrow('Customer not found');
		});
	});
});

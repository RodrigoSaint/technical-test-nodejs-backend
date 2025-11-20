import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { CustomerRepository } from './customer.repository';
import { db } from '@techinical-test-nodejs-backend/db';
import { customerTable } from '@techinical-test-nodejs-backend/db/schema';
import type { CreateCustomerInput, UpdateCustomerInput, GetAllCustomersInput } from '../validators/customer';

vi.mock('@techinical-test-nodejs-backend/db', () => ({
	db: {
		select: vi.fn(),
		insert: vi.fn(),
		update: vi.fn(),
		delete: vi.fn(),
	},
}));

const mockDb = db as unknown as {
	select: Mock;
	insert: Mock;
	update: Mock;
	delete: Mock;
};

describe('CustomerRepository', () => {
	let repository: CustomerRepository;

	beforeEach(() => {
		repository = new CustomerRepository();
		vi.clearAllMocks();
	});

	describe('findAll', () => {
		it('should return all customers with default pagination', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
				{ id: 2, name: 'Jane Smith', email: 'jane@example.com' },
			];

			const mockOffset = vi.fn().mockResolvedValue(mockCustomers);
			const mockLimit = vi.fn().mockReturnValue({ offset: mockOffset });
			const mockFrom = vi.fn().mockReturnValue({ limit: mockLimit });
			const mockCountFrom = vi.fn().mockResolvedValue([{ count: 2 }]);
			mockDb.select.mockReturnValueOnce({ from: mockFrom }).mockReturnValueOnce({ from: mockCountFrom });

			const result = await repository.findAll();

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(customerTable);
			expect(mockLimit).toHaveBeenCalledWith(10);
			expect(mockOffset).toHaveBeenCalledWith(0);
			expect(result).toEqual({
				items: mockCustomers,
				total: 2,
				page: 1,
				totalPages: 1,
				limit: 10,
			});
		});

		it('should return customers with custom pagination', async () => {
			const mockCustomers = [
				{ id: 3, name: 'Bob Johnson', email: 'bob@example.com' },
			];

			const params: GetAllCustomersInput = { page: 2, limit: 5 };

			const mockOffset = vi.fn().mockResolvedValue(mockCustomers);
			const mockLimit = vi.fn().mockReturnValue({ offset: mockOffset });
			const mockFrom = vi.fn().mockReturnValue({ limit: mockLimit });
			const mockCountFrom = vi.fn().mockResolvedValue([{ count: 10 }]);
			mockDb.select.mockReturnValueOnce({ from: mockFrom }).mockReturnValueOnce({ from: mockCountFrom });

			const result = await repository.findAll(params);

			expect(mockLimit).toHaveBeenCalledWith(5);
			expect(mockOffset).toHaveBeenCalledWith(5);
			expect(result).toEqual({
				items: mockCustomers,
				total: 10,
				page: 2,
				totalPages: 2,
				limit: 5,
			});
		});

		it('should filter customers by name', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10, name: 'John' };

			const mockOffset = vi.fn().mockResolvedValue(mockCustomers);
			const mockLimit = vi.fn().mockReturnValue({ offset: mockOffset });
			const mockWhere = vi.fn().mockReturnValue({ limit: mockLimit });
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			const mockCountWhere = vi.fn().mockResolvedValue([{ count: 1 }]);
			const mockCountFrom = vi.fn().mockReturnValue({ where: mockCountWhere });
			mockDb.select.mockReturnValueOnce({ from: mockFrom }).mockReturnValueOnce({ from: mockCountFrom });

			const result = await repository.findAll(params);

			expect(mockWhere).toHaveBeenCalled();
			expect(result).toEqual({
				items: mockCustomers,
				total: 1,
				page: 1,
				totalPages: 1,
				limit: 10,
			});
		});

		it('should filter customers by email', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10, email: 'john@' };

			const mockOffset = vi.fn().mockResolvedValue(mockCustomers);
			const mockLimit = vi.fn().mockReturnValue({ offset: mockOffset });
			const mockWhere = vi.fn().mockReturnValue({ limit: mockLimit });
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			const mockCountWhere = vi.fn().mockResolvedValue([{ count: 1 }]);
			const mockCountFrom = vi.fn().mockReturnValue({ where: mockCountWhere });
			mockDb.select.mockReturnValueOnce({ from: mockFrom }).mockReturnValueOnce({ from: mockCountFrom });

			const result = await repository.findAll(params);

			expect(mockWhere).toHaveBeenCalled();
			expect(result).toEqual({
				items: mockCustomers,
				total: 1,
				page: 1,
				totalPages: 1,
				limit: 10,
			});
		});

		it('should filter customers by both name and email', async () => {
			const mockCustomers = [
				{ id: 1, name: 'John Doe', email: 'john@example.com' },
			];

			const params: GetAllCustomersInput = { page: 1, limit: 10, name: 'John', email: 'example.com' };

			const mockOffset = vi.fn().mockResolvedValue(mockCustomers);
			const mockLimit = vi.fn().mockReturnValue({ offset: mockOffset });
			const mockWhere = vi.fn().mockReturnValue({ limit: mockLimit });
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			const mockCountWhere = vi.fn().mockResolvedValue([{ count: 1 }]);
			const mockCountFrom = vi.fn().mockReturnValue({ where: mockCountWhere });
			mockDb.select.mockReturnValueOnce({ from: mockFrom }).mockReturnValueOnce({ from: mockCountFrom });

			const result = await repository.findAll(params);

			expect(mockWhere).toHaveBeenCalled();
			expect(result).toEqual({
				items: mockCustomers,
				total: 1,
				page: 1,
				totalPages: 1,
				limit: 10,
			});
		});
	});

	describe('findById', () => {
		it('should return a customer when found', async () => {
			const mockCustomer = { id: 1, name: 'John Doe', email: 'john@example.com' };

			const mockWhere = vi.fn().mockResolvedValue([mockCustomer]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(1);

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(customerTable);
			expect(result).toEqual(mockCustomer);
		});

		it('should return null when customer not found', async () => {
			const mockWhere = vi.fn().mockResolvedValue([]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(999);

			expect(result).toBeNull();
		});
	});

	describe('create', () => {
		it('should create and return a new customer', async () => {
			const newCustomer: CreateCustomerInput = {
				name: 'Alice Wonder',
				email: 'alice@example.com',
			};

			const createdCustomer = { id: 3, ...newCustomer };

			const mockReturning = vi.fn().mockResolvedValue([createdCustomer]);
			const mockValues = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.insert.mockReturnValue({ values: mockValues });

			const result = await repository.create(newCustomer);

			expect(mockDb.insert).toHaveBeenCalledWith(customerTable);
			expect(mockValues).toHaveBeenCalledWith(newCustomer);
			expect(result).toEqual(createdCustomer);
		});
	});

	describe('update', () => {
		it('should update and return the customer when found', async () => {
			const updateData: UpdateCustomerInput = {
				name: 'John Updated',
				email: 'john.updated@example.com',
			};

			const updatedCustomer = { id: 1, ...updateData };

			const mockReturning = vi.fn().mockResolvedValue([updatedCustomer]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(1, updateData);

			expect(mockDb.update).toHaveBeenCalledWith(customerTable);
			expect(mockSet).toHaveBeenCalledWith(updateData);
			expect(result).toEqual(updatedCustomer);
		});

		it('should return null when customer not found', async () => {
			const updateData: UpdateCustomerInput = { name: 'John Updated' };

			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(999, updateData);

			expect(result).toBeNull();
		});
	});

	describe('delete', () => {
		it('should delete and return the customer when found', async () => {
			const deletedCustomer = { id: 1, name: 'John Doe', email: 'john@example.com' };

			const mockReturning = vi.fn().mockResolvedValue([deletedCustomer]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(1);

			expect(mockDb.delete).toHaveBeenCalledWith(customerTable);
			expect(result).toEqual(deletedCustomer);
		});

		it('should return null when customer not found', async () => {
			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(999);

			expect(result).toBeNull();
		});
	});
});

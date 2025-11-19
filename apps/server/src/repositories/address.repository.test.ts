import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { AddressRepository } from './address.repository';
import { db } from '@techinical-test-nodejs-backend/db';
import { addressTable } from '@techinical-test-nodejs-backend/db/schema';
import type { CreateAddressInput, UpdateAddressInput } from '../validators/address';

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

describe('AddressRepository', () => {
	let repository: AddressRepository;

	beforeEach(() => {
		repository = new AddressRepository();
		vi.clearAllMocks();
	});

	describe('findAll', () => {
		it('should return all addresses', async () => {
			const mockAddresses = [
				{ id: 1, street: '123 Main St', city: 'City', customerId: 1 },
				{ id: 2, street: '456 Oak Ave', city: 'Town', customerId: 2 },
			];

			const mockFrom = vi.fn().mockResolvedValue(mockAddresses);
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findAll();

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(addressTable);
			expect(result).toEqual(mockAddresses);
		});
	});

	describe('findById', () => {
		it('should return an address when found', async () => {
			const mockAddress = { id: 1, street: '123 Main St', city: 'City', customerId: 1 };

			const mockWhere = vi.fn().mockResolvedValue([mockAddress]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(1);

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(addressTable);
			expect(result).toEqual(mockAddress);
		});

		it('should return null when address not found', async () => {
			const mockWhere = vi.fn().mockResolvedValue([]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(999);

			expect(result).toBeNull();
		});
	});

	describe('findByCustomerId', () => {
		it('should return addresses for a specific customer', async () => {
			const mockAddresses = [
				{ id: 1, street: '123 Main St', city: 'City', customerId: 1 },
				{ id: 2, street: '456 Oak Ave', city: 'City', customerId: 1 },
			];

			const mockWhere = vi.fn().mockResolvedValue(mockAddresses);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findByCustomerId(1);

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(addressTable);
			expect(result).toEqual(mockAddresses);
		});
	});

	describe('create', () => {
		it('should create and return a new address', async () => {
			const newAddress: CreateAddressInput = {
				street: '789 Elm St',
				city: 'Village',
				customerId: 3,
			};

			const createdAddress = { id: 3, ...newAddress };

			const mockReturning = vi.fn().mockResolvedValue([createdAddress]);
			const mockValues = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.insert.mockReturnValue({ values: mockValues });

			const result = await repository.create(newAddress);

			expect(mockDb.insert).toHaveBeenCalledWith(addressTable);
			expect(mockValues).toHaveBeenCalledWith(newAddress);
			expect(result).toEqual(createdAddress);
		});
	});

	describe('update', () => {
		it('should update and return the address when found', async () => {
			const updateData: UpdateAddressInput = {
				street: '999 Updated St',
				city: 'New City',
			};

			const updatedAddress = { id: 1, ...updateData, customerId: 1 };

			const mockReturning = vi.fn().mockResolvedValue([updatedAddress]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(1, updateData);

			expect(mockDb.update).toHaveBeenCalledWith(addressTable);
			expect(mockSet).toHaveBeenCalledWith(updateData);
			expect(result).toEqual(updatedAddress);
		});

		it('should return null when address not found', async () => {
			const updateData: UpdateAddressInput = { street: '999 Updated St' };

			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(999, updateData);

			expect(result).toBeNull();
		});
	});

	describe('delete', () => {
		it('should delete and return the address when found', async () => {
			const deletedAddress = { id: 1, street: '123 Main St', city: 'City', customerId: 1 };

			const mockReturning = vi.fn().mockResolvedValue([deletedAddress]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(1);

			expect(mockDb.delete).toHaveBeenCalledWith(addressTable);
			expect(result).toEqual(deletedAddress);
		});

		it('should return null when address not found', async () => {
			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(999);

			expect(result).toBeNull();
		});
	});
});

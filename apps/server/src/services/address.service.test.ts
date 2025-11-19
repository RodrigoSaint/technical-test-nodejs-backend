import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { AddressService } from './address.service';
import { NotFoundError } from '../errors/app-errors';
import type { CreateAddressInput, UpdateAddressInput } from '../validators/address';

vi.mock('../repositories/address.repository');

type MockRepository = {
	findAll: Mock;
	findById: Mock;
	findByCustomerId: Mock;
	create: Mock;
	update: Mock;
	delete: Mock;
};

describe('AddressService', () => {
	let service: AddressService;
	let mockRepository: MockRepository;

	beforeEach(() => {
		mockRepository = {
			findAll: vi.fn(),
			findById: vi.fn(),
			findByCustomerId: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			delete: vi.fn(),
		};
		service = new AddressService(mockRepository);
	});

	describe('getAllAddresses', () => {
		it('should return all addresses', async () => {
			const mockAddresses = [
				{ id: 1, street: '123 Main St', city: 'City', customerId: 1 },
				{ id: 2, street: '456 Oak Ave', city: 'Town', customerId: 2 },
			];

			mockRepository.findAll.mockResolvedValue(mockAddresses);

			const result = await service.getAllAddresses();

			expect(mockRepository.findAll).toHaveBeenCalled();
			expect(result).toEqual(mockAddresses);
		});
	});

	describe('getAddressById', () => {
		it('should return an address when found', async () => {
			const mockAddress = { id: 1, street: '123 Main St', city: 'City', customerId: 1 };

			mockRepository.findById.mockResolvedValue(mockAddress);

			const result = await service.getAddressById({ id: 1 });

			expect(mockRepository.findById).toHaveBeenCalledWith(1);
			expect(result).toEqual(mockAddress);
		});

		it('should throw NotFoundError when address not found', async () => {
			mockRepository.findById.mockResolvedValue(null);

			await expect(service.getAddressById({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.getAddressById({ id: 999 })).rejects.toThrow('Address not found');
		});
	});

	describe('getAddressesByCustomerId', () => {
		it('should return addresses for a specific customer', async () => {
			const mockAddresses = [
				{ id: 1, street: '123 Main St', city: 'City', customerId: 1 },
				{ id: 2, street: '456 Oak Ave', city: 'City', customerId: 1 },
			];

			mockRepository.findByCustomerId.mockResolvedValue(mockAddresses);

			const result = await service.getAddressesByCustomerId({ customerId: 1 });

			expect(mockRepository.findByCustomerId).toHaveBeenCalledWith(1);
			expect(result).toEqual(mockAddresses);
		});
	});

	describe('createAddress', () => {
		it('should create and return a new address', async () => {
			const newAddress: CreateAddressInput = {
				street: '789 Elm St',
				city: 'Village',
				customerId: 3,
				zip: '12345',
				country: 'USA',
			};

			const createdAddress = { id: 3, ...newAddress };

			mockRepository.create.mockResolvedValue(createdAddress);

			const result = await service.createAddress(newAddress);

			expect(mockRepository.create).toHaveBeenCalledWith(newAddress);
			expect(result).toEqual(createdAddress);
		});
	});

	describe('updateAddress', () => {
		it('should update and return the address when found', async () => {
			const updateData: UpdateAddressInput = {
				street: '999 Updated St',
				city: 'New City',
			};

			const updatedAddress = { id: 1, ...updateData, customerId: 1, zip: '12345', country: 'USA' };

			mockRepository.update.mockResolvedValue(updatedAddress);

			const result = await service.updateAddress({ id: 1, data: updateData });

			expect(mockRepository.update).toHaveBeenCalledWith(1, updateData);
			expect(result).toEqual(updatedAddress);
		});

		it('should throw NotFoundError when address not found', async () => {
			const updateData: UpdateAddressInput = { street: '999 Updated St' };

			mockRepository.update.mockResolvedValue(null);

			await expect(service.updateAddress({ id: 999, data: updateData })).rejects.toThrow(NotFoundError);
			await expect(service.updateAddress({ id: 999, data: updateData })).rejects.toThrow('Address not found');
		});
	});

	describe('deleteAddress', () => {
		it('should delete and return the address when found', async () => {
			const deletedAddress = { id: 1, street: '123 Main St', city: 'City', customerId: 1 };

			mockRepository.delete.mockResolvedValue(deletedAddress);

			const result = await service.deleteAddress({ id: 1 });

			expect(mockRepository.delete).toHaveBeenCalledWith(1);
			expect(result).toEqual(deletedAddress);
		});

		it('should throw NotFoundError when address not found', async () => {
			mockRepository.delete.mockResolvedValue(null);

			await expect(service.deleteAddress({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.deleteAddress({ id: 999 })).rejects.toThrow('Address not found');
		});
	});
});

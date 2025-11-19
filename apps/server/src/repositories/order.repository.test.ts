import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { OrderRepository } from './order.repository';
import { db } from '@techinical-test-nodejs-backend/db';
import { ordersTable } from '@techinical-test-nodejs-backend/db/schema';
import type { CreateOrderInput, UpdateOrderInput } from '../validators/order';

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

describe('OrderRepository', () => {
	let repository: OrderRepository;

	beforeEach(() => {
		repository = new OrderRepository();
		vi.clearAllMocks();
	});

	describe('findAll', () => {
		it('should return all orders', async () => {
			const mockOrders = [
				{ id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 },
				{ id: 2, customerId: 2, orderDate: new Date('2024-01-02'), totalAmount: 200.75 },
			];

			const mockFrom = vi.fn().mockResolvedValue(mockOrders);
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findAll();

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(ordersTable);
			expect(result).toEqual(mockOrders);
		});
	});

	describe('findById', () => {
		it('should return an order when found', async () => {
			const mockOrder = { id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 };

			const mockWhere = vi.fn().mockResolvedValue([mockOrder]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(1);

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(ordersTable);
			expect(result).toEqual(mockOrder);
		});

		it('should return null when order not found', async () => {
			const mockWhere = vi.fn().mockResolvedValue([]);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findById(999);

			expect(result).toBeNull();
		});
	});

	describe('findByCustomerId', () => {
		it('should return orders for a specific customer', async () => {
			const mockOrders = [
				{ id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 },
				{ id: 2, customerId: 1, orderDate: new Date('2024-01-02'), totalAmount: 150.25 },
			];

			const mockWhere = vi.fn().mockResolvedValue(mockOrders);
			const mockFrom = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.select.mockReturnValue({ from: mockFrom });

			const result = await repository.findByCustomerId(1);

			expect(mockDb.select).toHaveBeenCalled();
			expect(mockFrom).toHaveBeenCalledWith(ordersTable);
			expect(result).toEqual(mockOrders);
		});
	});

	describe('create', () => {
		it('should create and return a new order', async () => {
			const newOrder: CreateOrderInput = {
				customerId: 1,
				orderDate: '2024-01-03',
				totalAmount: '250.00',
			};

			const createdOrder = { id: 3, ...newOrder };

			const mockReturning = vi.fn().mockResolvedValue([createdOrder]);
			const mockValues = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.insert.mockReturnValue({ values: mockValues });

			const result = await repository.create(newOrder);

			expect(mockDb.insert).toHaveBeenCalledWith(ordersTable);
			expect(mockValues).toHaveBeenCalledWith(newOrder);
			expect(result).toEqual(createdOrder);
		});
	});

	describe('update', () => {
		it('should update and return the order when found', async () => {
			const updateData: UpdateOrderInput = {
				orderDate: '2024-01-05',
				totalAmount: '300.00',
			};

			const updatedOrder = { id: 1, customerId: 1, ...updateData };

			const mockReturning = vi.fn().mockResolvedValue([updatedOrder]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(1, updateData);

			expect(mockDb.update).toHaveBeenCalledWith(ordersTable);
			expect(mockSet).toHaveBeenCalledWith(updateData);
			expect(result).toEqual(updatedOrder);
		});

		it('should return null when order not found', async () => {
			const updateData: UpdateOrderInput = { totalAmount: '300.00' };

			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			const mockSet = vi.fn().mockReturnValue({ where: mockWhere });
			mockDb.update.mockReturnValue({ set: mockSet });

			const result = await repository.update(999, updateData);

			expect(result).toBeNull();
		});
	});

	describe('delete', () => {
		it('should delete and return the order when found', async () => {
			const deletedOrder = { id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 };

			const mockReturning = vi.fn().mockResolvedValue([deletedOrder]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(1);

			expect(mockDb.delete).toHaveBeenCalledWith(ordersTable);
			expect(result).toEqual(deletedOrder);
		});

		it('should return null when order not found', async () => {
			const mockReturning = vi.fn().mockResolvedValue([]);
			const mockWhere = vi.fn().mockReturnValue({ returning: mockReturning });
			mockDb.delete.mockReturnValue({ where: mockWhere });

			const result = await repository.delete(999);

			expect(result).toBeNull();
		});
	});
});

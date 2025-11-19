import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { OrderService } from './order.service';
import { NotFoundError } from '../errors/app-errors';
import type { CreateOrderInput, UpdateOrderInput } from '../validators/order';

vi.mock('../repositories/order.repository');

type MockRepository = {
	findAll: Mock;
	findById: Mock;
	findByCustomerId: Mock;
	create: Mock;
	update: Mock;
	delete: Mock;
};

describe('OrderService', () => {
	let service: OrderService;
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
		service = new OrderService(mockRepository);
	});

	describe('getAllOrders', () => {
		it('should return all orders', async () => {
			const mockOrders = [
				{ id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 },
				{ id: 2, customerId: 2, orderDate: new Date('2024-01-02'), totalAmount: 200.75 },
			];

			mockRepository.findAll.mockResolvedValue(mockOrders);

			const result = await service.getAllOrders();

			expect(mockRepository.findAll).toHaveBeenCalled();
			expect(result).toEqual(mockOrders);
		});
	});

	describe('getOrderById', () => {
		it('should return an order when found', async () => {
			const mockOrder = { id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 };

			mockRepository.findById.mockResolvedValue(mockOrder);

			const result = await service.getOrderById({ id: 1 });

			expect(mockRepository.findById).toHaveBeenCalledWith(1);
			expect(result).toEqual(mockOrder);
		});

		it('should throw NotFoundError when order not found', async () => {
			mockRepository.findById.mockResolvedValue(null);

			await expect(service.getOrderById({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.getOrderById({ id: 999 })).rejects.toThrow('Order not found');
		});
	});

	describe('getOrdersByCustomerId', () => {
		it('should return orders for a specific customer', async () => {
			const mockOrders = [
				{ id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 },
				{ id: 2, customerId: 1, orderDate: new Date('2024-01-02'), totalAmount: 150.25 },
			];

			mockRepository.findByCustomerId.mockResolvedValue(mockOrders);

			const result = await service.getOrdersByCustomerId({ customerId: 1 });

			expect(mockRepository.findByCustomerId).toHaveBeenCalledWith(1);
			expect(result).toEqual(mockOrders);
		});
	});

	describe('createOrder', () => {
		it('should create and return a new order', async () => {
			const newOrder: CreateOrderInput = {
				customerId: 1,
				orderDate: '2024-01-03',
				totalAmount: '250.00',
			};

			const createdOrder = { id: 3, ...newOrder };

			mockRepository.create.mockResolvedValue(createdOrder);

			const result = await service.createOrder(newOrder);

			expect(mockRepository.create).toHaveBeenCalledWith(newOrder);
			expect(result).toEqual(createdOrder);
		});
	});

	describe('updateOrder', () => {
		it('should update and return the order when found', async () => {
			const updateData: UpdateOrderInput = {
				orderDate: '2024-01-05',
				totalAmount: '300.00',
			};

			const updatedOrder = { id: 1, customerId: 1, ...updateData };

			mockRepository.update.mockResolvedValue(updatedOrder);

			const result = await service.updateOrder({ id: 1, data: updateData });

			expect(mockRepository.update).toHaveBeenCalledWith(1, updateData);
			expect(result).toEqual(updatedOrder);
		});

		it('should throw NotFoundError when order not found', async () => {
			const updateData: UpdateOrderInput = { totalAmount: '300.00' };

			mockRepository.update.mockResolvedValue(null);

			await expect(service.updateOrder({ id: 999, data: updateData })).rejects.toThrow(NotFoundError);
			await expect(service.updateOrder({ id: 999, data: updateData })).rejects.toThrow('Order not found');
		});
	});

	describe('deleteOrder', () => {
		it('should delete and return the order when found', async () => {
			const deletedOrder = { id: 1, customerId: 1, orderDate: new Date('2024-01-01'), totalAmount: 100.50 };

			mockRepository.delete.mockResolvedValue(deletedOrder);

			const result = await service.deleteOrder({ id: 1 });

			expect(mockRepository.delete).toHaveBeenCalledWith(1);
			expect(result).toEqual(deletedOrder);
		});

		it('should throw NotFoundError when order not found', async () => {
			mockRepository.delete.mockResolvedValue(null);

			await expect(service.deleteOrder({ id: 999 })).rejects.toThrow(NotFoundError);
			await expect(service.deleteOrder({ id: 999 })).rejects.toThrow('Order not found');
		});
	});
});

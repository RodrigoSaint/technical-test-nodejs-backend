import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { CustomerService } from "../services/customer.service";
import { CustomerRepository } from "../repositories/customer.repository";
import {
	createCustomerSchema,
	updateCustomerSchema,
	customerParamSchema,
} from "../validators/customer";
import { errorHandler } from "../utils/error-handler";

const customerRouter = new Hono();
const customerRepository = new CustomerRepository();
const customerService = new CustomerService(customerRepository);

customerRouter.use("*", errorHandler);

customerRouter.get("/", async (c) => {
	const customers = await customerService.getAllCustomers();
	return c.json(customers);
});

customerRouter.get(
	"/:id",
	zValidator("param", customerParamSchema),
	async (c) => {
		const { id } = c.req.valid("param");
		const customer = await customerService.getCustomerById({ id });
		return c.json(customer);
	}
);

customerRouter.post(
	"/",
	zValidator("json", createCustomerSchema),
	async (c) => {
		const validatedData = c.req.valid("json");
		const customer = await customerService.createCustomer(validatedData);
		return c.json(customer, 201);
	}
);

customerRouter.patch(
	"/:id",
	zValidator("param", customerParamSchema),
	zValidator("json", updateCustomerSchema),
	async (c) => {
		const { id } = c.req.valid("param");
		const validatedData = c.req.valid("json");
		const customer = await customerService.updateCustomer({ id, data: validatedData });
		return c.json(customer);
	}
);

customerRouter.delete(
	"/:id",
	zValidator("param", customerParamSchema),
	async (c) => {
		const { id } = c.req.valid("param");
		const customer = await customerService.deleteCustomer({ id });
		return c.json({ message: "Customer deleted successfully", customer });
	}
);

export { customerRouter };

import { serial, pgTable, varchar, integer, date, decimal } from "drizzle-orm/pg-core";

export const customerTable = pgTable("customer", {
    id: serial().primaryKey(),
    name: varchar({ length: 100 }).notNull(),
    email: varchar({ length: 100 }).notNull()
});

export const addressTable = pgTable("address", {
    id: serial().primaryKey(),
    customerId: integer("customer_id").notNull().references(() => customerTable.id),
    type: varchar({ length: 50 }),
    street: varchar({ length: 100 }),
    city: varchar({ length: 50 }),
    zip: varchar({ length: 20 }),
    country: varchar({ length: 50 })
});

export const ordersTable = pgTable("orders", {
    id: serial().primaryKey(),
    customerId: integer("customer_id").notNull().references(() => customerTable.id),
    orderDate: date("order_date"),
    totalAmount: decimal("total_amount", { precision: 10, scale: 2 })
});



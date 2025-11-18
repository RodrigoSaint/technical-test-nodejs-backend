import { drizzle } from "drizzle-orm/node-postgres";

export const db = drizzle({
	connection: {
		host: process.env.DB_HOST,
		port: parseInt(process.env.DB_PORT),
		database: process.env.DB_NAME,
		user: process.env.DB_USER,
		password: process.env.DB_PASS,
	},
});

import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config({
	path: "../../apps/server/.env",
});

export default defineConfig({
	schema: "./src/schema.ts",
	out: "./src/migrations",
	dialect: "postgresql",
	dbCredentials: {
		host: "localhost",
		port: 5432,
		database: "test_db",
		user:"test_user",
		password: "test_pass",
		ssl: false
	},
});

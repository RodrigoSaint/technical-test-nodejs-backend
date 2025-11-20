import { z } from "zod";

const envSchema = z.object({
	DB_HOST: z.string().min(1, "DB_HOST is required"),
	DB_PORT: z.string().min(1, "DB_PORT is required"),
	DB_NAME: z.string().min(1, "DB_NAME is required"),
	DB_USER: z.string().min(1, "DB_USER is required"),
	DB_PASS: z.string().min(1, "DB_PASS is required"),
	NEBIUS_API_KEY: z.string().min(1, "NEBIUS_API_KEY is required"),
	API_KEY: z.string().min(1, "API_KEY is required"),
});

export const validateEnvVariables = (): void => {
	try {
		envSchema.parse(process.env);
	} catch (error) {
		if (error instanceof z.ZodError) {
			const missingVars = error.issues.map((err) => err.path.join("."));
			throw new Error(
				`Missing required environment variables: ${missingVars.join(", ")}`,
			);
		}
		throw error;
	}
}

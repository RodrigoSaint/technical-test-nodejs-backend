import { z } from "zod";

export const agentQuerySchema = z.object({
	message: z.string().min(1, "Message is required"),
});

export type AgentQueryInput = z.infer<typeof agentQuerySchema>;

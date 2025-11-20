#!/usr/bin/env node
import "dotenv/config";
import WebSocket from "ws";
import enquirer from "enquirer";

const WS_URL = process.env.WS_URL;
const API_KEY = process.env.API_KEY;
const INITIAL_DELAY_MS = 3000;

if (!WS_URL || !API_KEY) throw new Error("The env variables WS_URL API_KEY were not defined");

interface AnswerChunkMessage {
	type: "answerChunk";
	content: string;
}

interface AnswerCompleteMessage {
	type: "answerComplete";
}

interface ErrorMessage {
	type: "error";
	message: string;
}

type ServerMessage = AnswerChunkMessage | AnswerCompleteMessage | ErrorMessage;

function sleep(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

class AgentCLI {
	private ws: WebSocket | null = null;
	private isWaitingForResponse = false;

	private connect(): Promise<void> {
		return new Promise((resolve, reject) => {
			console.log(`\nConnecting to ${WS_URL}...`);

			const headers: Record<string, string> = {};
			if (API_KEY) {
				headers["X-API-Key"] = API_KEY;
			}

			this.ws = new WebSocket(WS_URL!, { headers });

			const connectionTimeout = setTimeout(() => {
				if (this.ws?.readyState !== WebSocket.OPEN) {
					this.ws?.terminate();
					reject(new Error("Connection timeout"));
				}
			}, 5000);

			this.ws.on("open", () => {
				clearTimeout(connectionTimeout);
				console.log("Connected to agent!\n");
				resolve();
			});

			this.ws.on("message", async (data: Buffer) => {
				const message: ServerMessage = JSON.parse(data.toString());
				await this.handleMessage(message);
			});

			this.ws.on("error", (error) => {
				clearTimeout(connectionTimeout);
				reject(error);
			});

			this.ws.on("close", () => {
				console.log("\nConnection closed.");
				process.exit(0);
			});
		});
	}

	private async handleMessage(message: ServerMessage): Promise<void> {
		switch (message.type) {
			case "answerChunk":
				process.stdout.write(message.content);
				break;

			case "answerComplete":
				console.log("\n");
				this.isWaitingForResponse = false;
				await this.promptUser();
				break;

			case "error":
				console.error(`\nError: ${message.message}\n`);
				this.isWaitingForResponse = false;
				await this.promptUser();
				break;
		}
	}

	private async promptUser(): Promise<void> {
		if (this.isWaitingForResponse) {
			return;
		}

		const { message } = await enquirer.prompt<{ message: string }>({
			name: "message",
			message: "You",
			type: "input",
		});

		console.log(message);

		if (!message) return this.promptUser();

		if (["exit", "quit"].includes(message.toLowerCase())) {
			console.log("Goodbye!");
			this.ws?.close();
			process.exit(0);
		}

		if (this.ws?.readyState === WebSocket.OPEN) {
			this.isWaitingForResponse = true;
			this.ws.send(message);
			console.log("\nAgent: ");
			return;
		}

		console.error("Not connected to server.");
		await this.promptUser();
	}

	async start(): Promise<void> {
		console.log("=".repeat(50));
		console.log("        Agent CLI - WebSocket Client");
		console.log("=".repeat(50));
		console.log("\nType 'exit' or 'quit' to close the connection.\n");

		if (!API_KEY) {
			console.warn("Warning: No API_KEY environment variable set.");
			console.warn(
				"Connection may fail if the server requires authentication.\n",
			);
		}

		console.log(
			`Waiting ${INITIAL_DELAY_MS / 1000} seconds before connecting...`,
		);
		await sleep(INITIAL_DELAY_MS);

		await this.connect();
		await this.promptUser();
	}
}

const cli = new AgentCLI();
cli.start();

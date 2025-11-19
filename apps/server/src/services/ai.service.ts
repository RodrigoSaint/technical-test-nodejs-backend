import OpenAI from "openai";

export class AiService {
    client: OpenAI;

    constructor() {
        this.client = new OpenAI({
            baseURL: "https://api.studio.nebius.com/v1/",
            apiKey: process.env.NEBIUS_API_KEY,
        });
    }

    async sendMessage(message: string) {
        const result = await this.client.chat.completions.create({
            "model": "meta-llama/Llama-3.3-70B-Instruct",
            "temperature": 0,
            "messages": [
                {
                    role: "user",
                    content: [{ text: message, type: "text" }]
                }
            ],
        });

        return result.choices[0]?.message
    }

    async streamMessage(message: string) {
        const stream = await this.client.chat.completions.create({
            "model": "meta-llama/Llama-3.3-70B-Instruct",
            "temperature": 0,
            "messages": [
                {
                    role: "user",
                    content: [{ text: message, type: "text" }]
                }
            ],
            "stream": true,
        });

        return stream;
    }
}

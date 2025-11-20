import { ChatOpenAI } from "@langchain/openai";
import {
    END,
    MemorySaver,
    MessagesAnnotation,
    START,
    StateGraph,
} from "@langchain/langgraph";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { getAllToolsMetadata } from "../utils/register-tool";
import { SystemMessage } from "@langchain/core/messages";
import logger from "../utils/logger";


export class AiService {
    model: ChatOpenAI;
    // TODO: Handle types
    graph;

    private readonly systemMessage = `
You are an AI agent specialized in helping users find and manage customer data.

The system contains:
- **Customers**: Customer records with name and email
- **Addresses**: Customer addresses with type, street, city, zip code, and country
- **Orders**: Customer orders with order date and total amount

You have access to tools to query and manage customer data. Use these tools ONLY when:
- The user asks to retrieve, find, or search for customer information
- The user asks to create, update, or delete customer records
- You need actual data from the database to answer the question

Do NOT use tools when:
- Answering general questions about what the system can do
- The user is just greeting you or having a casual conversation
- You can answer based on the system description above

Be helpful, polite and concise. When you need data, use the appropriate tools. When you don't need data, just respond directly.
`;

    constructor(services: any[]) {
        this.model = new ChatOpenAI({
            model: "meta-llama/Llama-3.3-70B-Instruct",
            //model: "gpt-4",
            temperature: 0,
            streaming: true,
            configuration: {
                baseURL: "https://api.studio.nebius.com/v1/",
                apiKey: process.env.NEBIUS_API_KEY,
                //apiKey: process.env.OPENAI_API_KEY,
            },
        });

        const tools = this.registerToolsFromServices(services)
        // TODO: Handle types
        this.model = this.model.bindTools(tools);
        const toolNode = new ToolNode(tools);
        const checkpointer = new MemorySaver();

        this.graph = new StateGraph(MessagesAnnotation)
            .addNode("llm_call", this.sendMessageToLLM.bind(this))
            .addNode("toolNode", toolNode)
            .addEdge(START, "llm_call")
            .addConditionalEdges("llm_call", this.shouldContinue, [
                "toolNode",
                END,
            ])
            .addEdge("toolNode", "llm_call")
            .compile({ checkpointer });
    }

    private registerToolsFromServices(services: any[]) {
        return services.flatMap((service) => {
            const toolsMetadata = getAllToolsMetadata(service.constructor);

            return toolsMetadata.map((metadata) =>
                new DynamicStructuredTool({
                    description: metadata.description,
                    name: metadata.methodName,
                    schema: metadata.schema,
                    async func(input) {
                        const result = await service[metadata.methodName](
                            input,
                        );
                        return typeof result === "string"
                            ? result
                            : JSON.stringify(result, null, 2);
                    },
                })
            );
        });
    }

    stream(message: string, threadId: string) {
        return this.graph.streamEvents(
            { messages: [{ role: "user", content: message }] },
            {
                configurable: { thread_id: threadId },
                version: "v2",
            },
        );
    }

    private async shouldContinue(state: typeof MessagesAnnotation.State) {
        const messages = state.messages;
        const lastMessage = messages.at(-1);

        const isAgentCallingTools = lastMessage &&
            "tool_calls" in lastMessage &&
            Array.isArray(lastMessage.tool_calls) &&
            lastMessage.tool_calls.length > 0;

        if (isAgentCallingTools) {
            logger.info("Tool calls:", { toolCalls: lastMessage["tool_calls"] });
            return "toolNode";
        }

        logger.info("No tool calls, ending conversation turn");
        return "__end__";
    }

    private async sendMessageToLLM(state: typeof MessagesAnnotation.State) {
        const response = await this.model.invoke([
            new SystemMessage(this.systemMessage),
            ...state.messages,
        ]);

        return { messages: [response] };
    }
}

import { ChatOpenAI } from "@langchain/openai";
import { StateGraph, MessagesAnnotation, START, END, MemorySaver } from "@langchain/langgraph"
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { DynamicStructuredTool } from "@langchain/core/tools";
import { getAllToolsMetadata } from "../utils/register-tool";

export class AiService {
    model: ChatOpenAI;
    // TODO: Handle types
    graph;

    constructor(services: any[]) {
        this.model = new ChatOpenAI({
            model: "meta-llama/Llama-3.3-70B-Instruct",
            temperature: 0,
            streaming: true,
            configuration: {
                baseURL: "https://api.studio.nebius.com/v1/",
                apiKey: process.env.NEBIUS_API_KEY,
            }
        });

        const tools = this.registerToolsFromServices(services);
        // TODO: Handle types
        this.model = this.model.bindTools(tools);
        const toolNode = new ToolNode(tools);
        const checkpointer = new MemorySaver();

        this.graph = new StateGraph(MessagesAnnotation)
            .addNode("llm_call", this.sendMessageToLLM.bind(this))
            .addNode("toolNode", toolNode)
            .addEdge(START, "llm_call")
            .addConditionalEdges("llm_call", this.shouldContinue, ["toolNode", END])
            .addEdge("toolNode", "llm_call")
            .compile({ checkpointer })
    }

    private registerToolsFromServices(services: any[]) {
        return services.flatMap(service => { 
            const toolsMetadata = getAllToolsMetadata(service.constructor);

            return toolsMetadata.map(metadata => new DynamicStructuredTool({
                description: metadata.description,
                name: metadata.methodName,
                schema: metadata.schema,
                async func(input) {
                    const result = await service[metadata.methodName](input);
                    return typeof result === 'string' ? result : JSON.stringify(result, null, 2);
                }
            }))
        })
    }

    stream(message: string, threadId: string) {
        return this.graph.streamEvents(
            { messages: [{ role: "user", content: message }] },
            {
                configurable: { thread_id: threadId },
                version: "v2"
            }
        );
    }

    private async shouldContinue(state: typeof MessagesAnnotation.State) {
        const messages = state.messages;
        const lastMessage = messages.at(-1);

        // If the LLM makes a tool call, then perform an action
        if (lastMessage && "tool_calls" in lastMessage && Array.isArray(lastMessage.tool_calls) && lastMessage.tool_calls.length > 0) {
            return "toolNode";
        }
        return "__end__";
    }


    private async sendMessageToLLM(state: typeof MessagesAnnotation.State) {
        console.log(`Invoking LLM with ${state.messages.length} messages`);
        const response = await this.model.invoke(state.messages);
        console.log(`LLM response:`, response.content ? 'has content' : 'no content', response.tool_calls?.length ? `${response.tool_calls.length} tool calls` : 'no tool calls');
        return { messages: [response] };
    }
}

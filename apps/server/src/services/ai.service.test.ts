import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { AiService } from './ai.service';

const mockBindTools = vi.fn();
const mockInvoke = vi.fn();

vi.mock('@langchain/openai', () => {
	return {
		ChatOpenAI: class MockChatOpenAI {
			bindTools = mockBindTools.mockReturnThis();
			invoke = mockInvoke;
			constructor() {
				return this;
			}
		},
	};
});

const mockStreamEvents = vi.fn();
const mockCompile = vi.fn();

vi.mock('@langchain/langgraph', () => {
	return {
		StateGraph: class MockStateGraph {
			addNode = vi.fn().mockReturnThis();
			addEdge = vi.fn().mockReturnThis();
			addConditionalEdges = vi.fn().mockReturnThis();
			compile = mockCompile.mockReturnValue({
				streamEvents: mockStreamEvents,
			});
			constructor() {
				return this;
			}
		},
		MessagesAnnotation: {
			State: {},
		},
		START: 'START',
		END: 'END',
		MemorySaver: vi.fn(),
	};
});

vi.mock('@langchain/langgraph/prebuilt', () => ({
	ToolNode: vi.fn(),
}));

vi.mock('@langchain/core/tools', () => ({
	DynamicStructuredTool: vi.fn(),
}));

vi.mock('@langchain/core/messages', () => ({
	SystemMessage: vi.fn(),
}));

vi.mock('../utils/register-tool', () => ({
	getAllToolsMetadata: vi.fn().mockReturnValue([]),
}));

type MockService = {
	constructor: Mock;
	testMethod: Mock;
	[key: string]: Mock;
};

describe('AiService', () => {
	let service: AiService;
	let mockServices: MockService[];

	beforeEach(() => {
		mockServices = [
			{
				constructor: vi.fn(),
				testMethod: vi.fn(),
			},
		];
		vi.clearAllMocks();
	});

	describe('constructor', () => {
		it('should initialize the AI service with services', () => {
			service = new AiService(mockServices);

			expect(service).toBeDefined();
			expect(service.model).toBeDefined();
			expect(service.graph).toBeDefined();
		});

		it('should initialize with empty services array', () => {
			service = new AiService([]);

			expect(service).toBeDefined();
			expect(service.model).toBeDefined();
			expect(service.graph).toBeDefined();
		});
	});

	describe('stream', () => {
		it('should call graph.streamEvents with correct parameters', () => {
			service = new AiService(mockServices);

			const message = 'Hello, AI!';
			const threadId = 'thread-123';

			service.stream(message, threadId);

			expect(mockStreamEvents).toHaveBeenCalledWith(
				{ messages: [{ role: 'user', content: message }] },
				{
					configurable: { thread_id: threadId },
					version: 'v2',
				}
			);
		});

		it('should return the result from graph.streamEvents', () => {
			service = new AiService(mockServices);

			const mockResult = { data: 'stream-result' };
			mockStreamEvents.mockReturnValue(mockResult);

			const result = service.stream('Test message', 'thread-456');

			expect(result).toEqual(mockResult);
		});
	});

	describe('shouldContinue', () => {
		beforeEach(() => {
			service = new AiService(mockServices);
		});

		it('should return "toolNode" when last message has tool_calls', async () => {
			const state = {
				messages: [
					{ content: 'test' },
					{ tool_calls: [{ id: '1', name: 'test-tool' }] },
				],
			};

			const result = await (service as any).shouldContinue(state);

			expect(result).toBe('toolNode');
		});

		it('should return "__end__" when last message has no tool_calls', async () => {
			const state = {
				messages: [
					{ content: 'test' },
					{ content: 'response' },
				],
			};

			const result = await (service as any).shouldContinue(state);

			expect(result).toBe('__end__');
		});

		it('should return "__end__" when last message has empty tool_calls array', async () => {
			const state = {
				messages: [
					{ content: 'test' },
					{ tool_calls: [] },
				],
			};

			const result = await (service as any).shouldContinue(state);

			expect(result).toBe('__end__');
		});

		it('should return "__end__" when messages array is empty', async () => {
			const state = {
				messages: [],
			};

			const result = await (service as any).shouldContinue(state);

			expect(result).toBe('__end__');
		});
	});

	describe('sendMessageToLLM', () => {
		beforeEach(() => {
			service = new AiService(mockServices);
		});

		it('should invoke model with system message and state messages', async () => {
			const mockResponse = { content: 'AI response' };
			mockInvoke.mockResolvedValue(mockResponse);

			const state = {
				messages: [{ role: 'user', content: 'Hello' }],
			};

			const result = await (service as any).sendMessageToLLM(state);

			expect(mockInvoke).toHaveBeenCalled();
			expect(result).toEqual({ messages: [mockResponse] });
		});
	});

	describe('registerToolsFromServices', () => {
		it('should create service instance successfully with services containing tools', async () => {
			const { getAllToolsMetadata } = await import('../utils/register-tool');
			const z = await import('zod');
			const toolsMetadata = [
				{
					methodName: 'testMethod',
					description: 'Test method description',
					schema: z.z.object({}),
				},
			];

			vi.mocked(getAllToolsMetadata).mockReturnValue(toolsMetadata);

			service = new AiService(mockServices);

			expect(service).toBeDefined();
			expect(service.model).toBeDefined();
		});

		it('should handle empty services array', () => {
			service = new AiService([]);

			expect(service).toBeDefined();
			expect(service.model).toBeDefined();
		});
	});
});

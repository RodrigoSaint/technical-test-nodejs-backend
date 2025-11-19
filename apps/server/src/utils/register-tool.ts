import { z, type ZodType } from "zod";

export interface ToolMetadata {
	description: string;
	schema: ZodType;
	methodName: string;
}

interface RegisterToolOptions {
	description: string;
	schema?: ZodType;
}

// Symbol to store metadata on class prototypes
const TOOL_METADATA_KEY = Symbol("toolMetadata");

/**
 * Decorator that registers a method as a tool with metadata
 * @param options Tool configuration with description and zod schema
 */
export function RegisterTool(options: RegisterToolOptions) {
	return function (
		target: any,
		propertyKey: string,
		descriptor: PropertyDescriptor
	) {
		// Store metadata on the constructor itself
		const constructor = target.constructor;

		// Get existing metadata or initialize new Map
		if (!constructor[TOOL_METADATA_KEY]) {
			constructor[TOOL_METADATA_KEY] = new Map<string, ToolMetadata>();
		}

		const metadataMap = constructor[TOOL_METADATA_KEY] as Map<
			string,
			ToolMetadata
		>;

		// Store the metadata for this method
		metadataMap.set(propertyKey, {
			description: options.description,
			schema: options.schema ?? z.object({}),
			methodName: propertyKey,
		});

		return descriptor;
	};
}

/**
 * Gets metadata for a specific tool by method name
 * @param targetClass The class constructor
 * @param methodName The method name to get metadata for
 */
export function getToolMetadata(
	targetClass: any,
	methodName: string
): ToolMetadata | undefined {
	const metadataMap = targetClass[TOOL_METADATA_KEY] as Map<
		string,
		ToolMetadata
	>;
	return metadataMap?.get(methodName);
}

/**
 * Gets metadata for all registered tools on a class
 * @param targetClass The class constructor
 */
export function getAllToolsMetadata(targetClass: any): ToolMetadata[] {
	const metadataMap = targetClass[TOOL_METADATA_KEY] as Map<
		string,
		ToolMetadata
	>;
	return metadataMap ? Array.from(metadataMap.values()) : [];
}

import type { McpServer } from '@modelcontextprotocol/server';
import type { WebElement } from 'selenium-webdriver';
import * as z from 'zod';
import { ElementQuery, waitForElement } from './locators.js';
import { locatorSchema } from './schemas.js';

type ToolArgs<Shape extends z.ZodRawShape> = z.output<z.ZodObject<Shape>>;

interface ToolMetadata {
    name: string;
    aliases?: string[];
    description: string;
    errorPrefix: string;
}

interface ToolDefinition<Shape extends z.ZodRawShape> extends ToolMetadata {
    input: Shape;
    run: (args: ToolArgs<Shape>) => Promise<string>;
}

interface ElementToolDefinition<Shape extends z.ZodRawShape> extends ToolMetadata {
    input?: Shape;
    run: (element: WebElement, args: ToolArgs<Shape>, query: ElementQuery) => Promise<string>;
}

const textContent = (text: string) => [{ type: 'text' as const, text }];

export const defineTool = <Shape extends z.ZodRawShape>(
    server: McpServer,
    { name, aliases = [], description, input, errorPrefix, run }: ToolDefinition<Shape>
): void => {
    const inputSchema = z.object(input);
    const handler = async (args: unknown) => {
        try {
            return { content: textContent(await run(args as ToolArgs<Shape>)) };
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return { content: textContent(`${errorPrefix}: ${message}`), isError: true };
        }
    };

    server.registerTool(name, { description, inputSchema }, handler);
    for (const alias of aliases) {
        server.registerTool(alias, { description: `${description} (alias for ${name})`, inputSchema }, handler);
    }
};

export const defineElementTool = <Shape extends z.ZodRawShape = Record<never, never>>(
    server: McpServer,
    { input, run, ...metadata }: ElementToolDefinition<Shape>
): void => {
    defineTool(server, {
        ...metadata,
        input: { ...locatorSchema, ...input } as z.ZodRawShape,
        run: async (args) => {
            const query = args as unknown as ElementQuery;
            return run(await waitForElement(query), args as unknown as ToolArgs<Shape>, query);
        }
    });
};

export const toJson = (value: unknown): string => JSON.stringify(value, null, 2);

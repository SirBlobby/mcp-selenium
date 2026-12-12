import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { getDriver } from '../../core/session.js';
import { defineTool } from '../../core/tool.js';

const scriptArgsSchema = z.array(z.any()).optional().describe('Arguments to pass to the script');

export const registerScriptActions = (server: McpServer) => {
    defineTool(server, {
        name: 'execute_javascript',
        description: 'executes JavaScript code in the browser',
        input: {
            script: z.string().describe('JavaScript code to execute'),
            args: scriptArgsSchema
        },
        errorPrefix: 'Error executing JavaScript',
        run: async ({ script, args = [] }) => {
            const result = await runScript(script, ...args);
            return `JavaScript executed successfully. Result: ${JSON.stringify(result)}`;
        }
    });

    defineTool(server, {
        name: 'execute_async_javascript',
        description: 'executes asynchronous JavaScript code in the browser',
        input: {
            script: z.string().describe('Asynchronous JavaScript code to execute (must call callback)'),
            args: scriptArgsSchema,
            timeout: z.number().optional().describe('Timeout in milliseconds')
        },
        errorPrefix: 'Error executing async JavaScript',
        run: async ({ script, args = [], timeout = 30000 }) => {
            const driver = getDriver();
            await driver.manage().setTimeouts({ script: timeout });
            const result = await driver.executeAsyncScript(script, ...args);
            return `Async JavaScript executed successfully. Result: ${JSON.stringify(result)}`;
        }
    });
};

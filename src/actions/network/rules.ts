import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { defineTool, toJson } from '../../core/tool.js';
import { getNetworkMonitor } from '../../network/index.js';

export const registerNetworkRuleActions = (server: McpServer) => {
    defineTool(server, {
        name: 'add_network_rule',
        description: 'blocks, mocks or changes headers of requests matching a URL (Chrome, Edge, Firefox)',
        input: {
            action: z.enum(['block', 'mock', 'set_headers']).describe('What to do with matching requests'),
            urlContains: z.string().describe('Apply to URLs containing this text'),
            statusCode: z.number().int().optional().describe('Response status for mock (default: 200)'),
            headers: z.record(z.string(), z.string()).optional().describe('Response headers for mock, or request headers for set_headers'),
            body: z.string().optional().describe('Response body for mock')
        },
        errorPrefix: 'Error adding network rule',
        run: async (rule) => {
            const monitor = await getNetworkMonitor();
            const addedRule = await monitor.addRule(rule);
            return `Added network rule ${addedRule.id}`;
        }
    });

    defineTool(server, {
        name: 'list_network_rules',
        description: 'lists active network rules',
        input: {},
        errorPrefix: 'Error listing network rules',
        run: async () => {
            const monitor = await getNetworkMonitor();
            return toJson(monitor.listRules());
        }
    });

    defineTool(server, {
        name: 'remove_network_rule',
        description: 'removes a network rule',
        input: {
            ruleId: z.number().int().describe('Id of the rule to remove')
        },
        errorPrefix: 'Error removing network rule',
        run: async ({ ruleId }) => {
            const monitor = await getNetworkMonitor();
            await monitor.removeRule(ruleId);
            return `Removed network rule ${ruleId}`;
        }
    });

    defineTool(server, {
        name: 'set_auth_credentials',
        description: 'answers HTTP authentication prompts, omit both fields to stop',
        input: {
            username: z.string().optional().describe('Username'),
            password: z.string().optional().describe('Password')
        },
        errorPrefix: 'Error setting credentials',
        run: async ({ username, password }) => {
            const hasCredentials = username !== undefined && password !== undefined;
            if (!hasCredentials && (username !== undefined || password !== undefined)) {
                throw new Error('Provide both username and password');
            }
            const monitor = await getNetworkMonitor();
            await monitor.setCredentials(hasCredentials ? { username, password } : undefined);
            return hasCredentials ? 'Credentials set' : 'Credentials cleared';
        }
    });

    defineTool(server, {
        name: 'set_cache_behavior',
        description: 'enables or bypasses the browser cache',
        input: {
            behavior: z.enum(['default', 'bypass']).describe('Cache behavior')
        },
        errorPrefix: 'Error setting cache behavior',
        run: async ({ behavior }) => {
            const monitor = await getNetworkMonitor();
            await monitor.setCacheBehavior(behavior);
            return `Cache behavior set to ${behavior}`;
        }
    });
};

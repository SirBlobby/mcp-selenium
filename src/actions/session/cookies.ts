import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { getDriver } from '../../core/session.js';
import { defineTool } from '../../core/tool.js';

export const registerCookieActions = (server: McpServer) => {
    defineTool(server, {
        name: 'get_cookies',
        description: 'gets all cookies',
        input: {},
        errorPrefix: 'Error getting cookies',
        run: async () => JSON.stringify(await getDriver().manage().getCookies())
    });

    defineTool(server, {
        name: 'add_cookie',
        description: 'adds a cookie',
        input: {
            name: z.string().describe('Cookie name'),
            value: z.string().describe('Cookie value'),
            path: z.string().optional().describe('Cookie path'),
            domain: z.string().optional().describe('Cookie domain'),
            secure: z.boolean().optional().describe('Is the cookie secure'),
            httpOnly: z.boolean().optional().describe('Is the cookie HTTP only'),
            expiry: z.number().optional().describe('Cookie expiry in seconds since epoch')
        },
        errorPrefix: 'Error adding cookie',
        run: async (cookie) => {
            await getDriver().manage().addCookie(cookie);
            return 'Cookie added';
        }
    });

    defineTool(server, {
        name: 'delete_cookie',
        description: 'deletes a cookie by name',
        input: {
            name: z.string().describe('Name of the cookie to delete')
        },
        errorPrefix: 'Error deleting cookie',
        run: async ({ name }) => {
            await getDriver().manage().deleteCookie(name);
            return `Cookie ${name} deleted`;
        }
    });

    defineTool(server, {
        name: 'delete_all_cookies',
        description: 'deletes all cookies',
        input: {},
        errorPrefix: 'Error deleting all cookies',
        run: async () => {
            await getDriver().manage().deleteAllCookies();
            return 'All cookies deleted';
        }
    });
};

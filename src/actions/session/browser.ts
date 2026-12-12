import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { browserNames, startDriver } from '../../browsers/index.js';
import { browserOptionsSchema } from '../../core/schemas.js';
import {
    addSession,
    closeCurrentSession,
    getCurrentSessionId,
    getDriver,
    listSessionIds
} from '../../core/session.js';
import { defineTool } from '../../core/tool.js';

export const registerBrowserActions = (server: McpServer) => {
    defineTool(server, {
        name: 'start_browser',
        description: 'launches browser',
        input: {
            browser: z.enum(browserNames).describe('Browser to launch'),
            options: browserOptionsSchema
        },
        errorPrefix: 'Error starting browser',
        run: async ({ browser, options = {} }) => {
            const driver = await startDriver(browser, options);
            return `Browser started with session_id: ${addSession(driver, browser)}`;
        }
    });

    defineTool(server, {
        name: 'navigate',
        description: 'navigates to a URL',
        input: {
            url: z.string().describe('URL to navigate to')
        },
        errorPrefix: 'Error navigating',
        run: async ({ url }) => {
            await getDriver().get(url);
            return `Navigated to ${url}`;
        }
    });

    defineTool(server, {
        name: 'close_session',
        description: 'closes the current browser session',
        input: {},
        errorPrefix: 'Error closing session',
        run: async () => `Browser session ${await closeCurrentSession()} closed`
    });

    defineTool(server, {
        name: 'get_browser_status',
        description: 'gets the status of the current browser session',
        input: {},
        errorPrefix: 'Error getting browser status',
        run: async () => {
            const currentSessionId = getCurrentSessionId();
            return currentSessionId
                ? `Active browser session: ${currentSessionId}\nOpen sessions: ${listSessionIds().join(', ')}`
                : 'No active browser session';
        }
    });
};

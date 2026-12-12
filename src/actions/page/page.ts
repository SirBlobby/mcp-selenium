import type { McpServer } from '@modelcontextprotocol/server';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import * as z from 'zod';
import { getDriver } from '../../core/session.js';
import { defineTool } from '../../core/tool.js';

export const registerPageActions = (server: McpServer) => {
    defineTool(server, {
        name: 'take_screenshot',
        description: 'captures a screenshot of the current page',
        input: {
            outputPath: z.string().optional().describe('Optional path where to save the screenshot. If not provided, saves to current directory with timestamp.')
        },
        errorPrefix: 'Error taking screenshot',
        run: async ({ outputPath }) => {
            const screenshot = await getDriver().takeScreenshot();
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
            const fullPath = resolve(outputPath || `screenshot-${timestamp}.png`);
            await mkdir(dirname(fullPath), { recursive: true });
            await writeFile(fullPath, screenshot, 'base64');
            return `Screenshot saved to ${fullPath}`;
        }
    });

    defineTool(server, {
        name: 'get_current_url',
        description: 'gets the current URL of the browser',
        input: {},
        errorPrefix: 'Error getting current URL',
        run: async () => getDriver().getCurrentUrl()
    });

    defineTool(server, {
        name: 'get_title',
        aliases: ['get_page_title'],
        description: 'gets the title of the current page',
        input: {},
        errorPrefix: 'Error getting title',
        run: async () => getDriver().getTitle()
    });

    defineTool(server, {
        name: 'get_page_source',
        aliases: ['page_source'],
        description: 'gets the complete HTML source of the page',
        input: {},
        errorPrefix: 'Error getting page source',
        run: async () => getDriver().getPageSource()
    });

    defineTool(server, {
        name: 'go_back',
        description: 'navigates back in browser history',
        input: {},
        errorPrefix: 'Error navigating back',
        run: async () => {
            await getDriver().navigate().back();
            return 'Navigated back in history';
        }
    });

    defineTool(server, {
        name: 'go_forward',
        description: 'navigates forward in browser history',
        input: {},
        errorPrefix: 'Error navigating forward',
        run: async () => {
            await getDriver().navigate().forward();
            return 'Navigated forward in history';
        }
    });

    defineTool(server, {
        name: 'refresh_page',
        description: 'refreshes the current page',
        input: {},
        errorPrefix: 'Error refreshing page',
        run: async () => {
            await getDriver().navigate().refresh();
            return 'Page refreshed';
        }
    });
};

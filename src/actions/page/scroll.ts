import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool, defineTool } from '../../core/tool.js';

const alignment = z.enum(['start', 'center', 'end', 'nearest']).optional();

export const registerScrollActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'scroll_to_element',
        description: 'scrolls to an element on the page',
        input: {
            behavior: z.enum(['auto', 'smooth', 'instant']).optional().describe('Scroll behavior'),
            block: alignment.describe('Vertical alignment'),
            inline: alignment.describe('Horizontal alignment')
        },
        errorPrefix: 'Error scrolling to element',
        run: async (element, { behavior = 'smooth', block = 'center', inline = 'nearest' }) => {
            await runScript('arguments[0].scrollIntoView(arguments[1]);', element, { behavior, block, inline });
            return `Scrolled to element with ${behavior} behavior`;
        }
    });

    defineElementTool(server, {
        name: 'scroll_element_into_view',
        description: "scrolls an element into view if it's not visible",
        input: {
            alignToTop: z.boolean().optional().describe('Align element to top of viewport')
        },
        errorPrefix: 'Error scrolling element into view',
        run: async (element, { alignToTop = true }) => {
            await runScript('arguments[0].scrollIntoView(arguments[1]);', element, alignToTop);
            return `Element scrolled into view (aligned to ${alignToTop ? 'top' : 'bottom'})`;
        }
    });

    defineTool(server, {
        name: 'scroll_to_top',
        description: 'scrolls to the top of the page',
        input: {},
        errorPrefix: 'Error scrolling to top',
        run: async () => {
            await runScript('window.scrollTo(0, 0);');
            return 'Scrolled to top of page';
        }
    });

    defineTool(server, {
        name: 'scroll_to_bottom',
        description: 'scrolls to the bottom of the page',
        input: {},
        errorPrefix: 'Error scrolling to bottom',
        run: async () => {
            await runScript('window.scrollTo(0, document.documentElement.scrollHeight);');
            return 'Scrolled to bottom of page';
        }
    });

    defineTool(server, {
        name: 'scroll_by_pixels',
        description: 'scrolls by a specified number of pixels',
        input: {
            x: z.number().describe('Horizontal pixels to scroll'),
            y: z.number().describe('Vertical pixels to scroll')
        },
        errorPrefix: 'Error scrolling by pixels',
        run: async ({ x, y }) => {
            await runScript('window.scrollBy(arguments[0], arguments[1]);', x, y);
            return `Scrolled by ${x}px horizontally and ${y}px vertically`;
        }
    });

    defineTool(server, {
        name: 'scroll_to_coordinates',
        description: 'scrolls to specific coordinates on the page',
        input: {
            x: z.number().describe('X coordinate to scroll to'),
            y: z.number().describe('Y coordinate to scroll to')
        },
        errorPrefix: 'Error scrolling to coordinates',
        run: async ({ x, y }) => {
            await runScript('window.scrollTo(arguments[0], arguments[1]);', x, y);
            return `Scrolled to coordinates (${x}, ${y})`;
        }
    });
};

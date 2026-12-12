import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { defineElementTool } from '../../core/tool.js';

export const registerElementActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'find_element',
        description: 'finds an element',
        errorPrefix: 'Error finding element',
        run: async () => 'Element found'
    });

    defineElementTool(server, {
        name: 'click_element',
        description: 'clicks an element',
        errorPrefix: 'Error clicking element',
        run: async (element) => {
            await element.click();
            return 'Element clicked';
        }
    });

    defineElementTool(server, {
        name: 'send_keys',
        description: 'sends keys to an element, aka typing',
        input: {
            text: z.string().describe('Text to enter into the element')
        },
        errorPrefix: 'Error entering text',
        run: async (element, { text }) => {
            await element.clear();
            await element.sendKeys(text);
            return `Text "${text}" entered into element`;
        }
    });

    defineElementTool(server, {
        name: 'get_element_text',
        description: 'gets the text() of an element',
        errorPrefix: 'Error getting element text',
        run: async (element) => element.getText()
    });

    defineElementTool(server, {
        name: 'upload_file',
        description: 'uploads a file using a file input element',
        input: {
            filePath: z.string().describe('Absolute path to the file to upload')
        },
        errorPrefix: 'Error uploading file',
        run: async (element, { filePath }) => {
            await element.sendKeys(filePath);
            return 'File upload initiated';
        }
    });
};

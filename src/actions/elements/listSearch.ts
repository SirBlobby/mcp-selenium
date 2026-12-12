import type { McpServer } from '@modelcontextprotocol/server';
import type { WebElement } from 'selenium-webdriver';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool, toJson } from '../../core/tool.js';

const itemSearchSchema = {
    searchText: z.string().describe('Text to search for in list items'),
    exact: z.boolean().optional().describe('Whether to match exact text (default: false)')
};

interface FoundItem {
    index: number;
    text: string;
}

const searchList = (
    list: WebElement,
    searchText: string,
    exact: boolean,
    shouldClick: boolean
): Promise<FoundItem | null> =>
    runScript<FoundItem | null>(`
        const [list, searchText, exact, shouldClick] = arguments;
        const items = Array.from(list.querySelectorAll('li'));
        const index = items.findIndex(item => {
            const text = item.textContent.trim();
            return exact ? text === searchText : text.includes(searchText);
        });
        if (index < 0) {
            return null;
        }
        const text = items[index].textContent.trim();
        if (shouldClick) {
            items[index].click();
        }
        return { index, text };
    `, list, searchText, exact, shouldClick);

export const registerListSearchActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'click_list_item_by_text',
        description: 'clicks on a list item that contains specific text',
        input: itemSearchSchema,
        errorPrefix: 'Error clicking list item by text',
        run: async (list, { searchText, exact = false }) => {
            const item = await searchList(list, searchText, exact, true);
            if (!item) {
                throw new Error(`No list item found containing text: "${searchText}"`);
            }
            return `Clicked list item at index ${item.index} with text: "${item.text}"`;
        }
    });

    defineElementTool(server, {
        name: 'find_list_item_by_text',
        description: 'finds the index of a list item that contains specific text',
        input: itemSearchSchema,
        errorPrefix: 'Error finding list item',
        run: async (list, { searchText, exact = false }) => {
            const item = await searchList(list, searchText, exact, false);
            return item
                ? `Found list item at index ${item.index} with text: "${item.text}"`
                : `No list item found containing text: "${searchText}"`;
        }
    });

    defineElementTool(server, {
        name: 'filter_list_items',
        description: 'filters list items based on text criteria',
        input: {
            filter: z.string().describe('Text to filter by'),
            filterType: z.enum(['contains', 'starts-with', 'ends-with', 'exact']).optional().describe('Type of text filtering')
        },
        errorPrefix: 'Error filtering list items',
        run: async (list, { filter, filterType = 'contains' }) => toJson(await runScript(`
            const [list, filter, filterType] = arguments;
            const matchers = {
                'contains': (text, query) => text.includes(query),
                'starts-with': (text, query) => text.startsWith(query),
                'ends-with': (text, query) => text.endsWith(query),
                'exact': (text, query) => text === query
            };
            const listItems = Array.from(list.querySelectorAll('li'));
            const items = listItems
                .map((item, index) => ({ index, text: item.textContent.trim(), innerHTML: item.innerHTML }))
                .filter(item => matchers[filterType](item.text.toLowerCase(), filter.toLowerCase()));
            return { totalItems: listItems.length, filteredCount: items.length, filter, filterType, items };
        `, list, filter, filterType))
    });
};

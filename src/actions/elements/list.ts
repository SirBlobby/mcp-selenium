import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool, toJson } from '../../core/tool.js';

const itemIndexSchema = {
    index: z.number().describe('Index of the list item (0-based)')
};

export const registerListActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'get_list_items',
        description: 'gets all items from a list element (ul or ol)',
        input: {
            includeIndex: z.boolean().optional().describe('Whether to include item index in the result (default: true)')
        },
        errorPrefix: 'Error getting list items',
        run: async (list, { includeIndex = true }) => toJson(await runScript(`
            const [list, includeIndex] = arguments;
            const items = Array.from(list.querySelectorAll('li')).map((item, index) => ({
                text: item.textContent.trim(),
                innerHTML: item.innerHTML,
                ...(includeIndex ? { index } : {})
            }));
            return { type: list.tagName.toLowerCase(), count: items.length, items };
        `, list, includeIndex))
    });

    defineElementTool(server, {
        name: 'get_list_item',
        description: 'gets a specific list item by index',
        input: itemIndexSchema,
        errorPrefix: 'Error getting list item',
        run: async (list, { index }) => {
            const item = await runScript(`
                const [list, index] = arguments;
                const item = list.querySelectorAll('li')[index];
                if (!item) {
                    return null;
                }
                return {
                    index,
                    text: item.textContent.trim(),
                    innerHTML: item.innerHTML,
                    attributes: Object.fromEntries(Array.from(item.attributes, attr => [attr.name, attr.value]))
                };
            `, list, index);
            return item ? toJson(item) : `List item at index ${index} not found`;
        }
    });

    defineElementTool(server, {
        name: 'click_list_item',
        description: 'clicks on a specific list item by index',
        input: itemIndexSchema,
        errorPrefix: 'Error clicking list item',
        run: async (list, { index }) => {
            const wasClicked = await runScript<boolean>(`
                const item = arguments[0].querySelectorAll('li')[arguments[1]];
                item?.click();
                return Boolean(item);
            `, list, index);
            if (!wasClicked) {
                throw new Error(`List item at index ${index} not found`);
            }
            return `Clicked list item at index ${index}`;
        }
    });

    defineElementTool(server, {
        name: 'get_list_item_count',
        description: 'gets the number of items in a list',
        errorPrefix: 'Error getting list item count',
        run: async (list) => {
            const { type, count } = await runScript<{ type: string; count: number }>(`
                const list = arguments[0];
                return { type: list.tagName, count: list.querySelectorAll('li').length };
            `, list);
            return `${type.toUpperCase()} list has ${count} items`;
        }
    });

    defineElementTool(server, {
        name: 'get_nested_lists',
        description: 'gets information about nested lists within a list',
        errorPrefix: 'Error getting nested lists',
        run: async (list) => toJson(await runScript(`
            const list = arguments[0];
            const allItems = Array.from(list.querySelectorAll('li'));
            const nestedLists = Array.from(list.querySelectorAll('li ul, li ol')).map((nestedList, index) => {
                const parentItem = nestedList.closest('li');
                return {
                    index,
                    type: nestedList.tagName.toLowerCase(),
                    parentItemIndex: allItems.indexOf(parentItem),
                    itemCount: nestedList.querySelectorAll('li').length,
                    parentText: parentItem?.firstChild?.textContent.trim() ?? ''
                };
            });
            return {
                hasNestedLists: nestedLists.length > 0,
                nestedLists,
                totalNested: nestedLists.length
            };
        `, list))
    });
};

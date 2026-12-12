import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { waitForElement } from '../../core/locators.js';
import { locatorStrategy } from '../../core/schemas.js';
import { getDriver } from '../../core/session.js';
import { defineElementTool, defineTool } from '../../core/tool.js';
import { toKeyCode } from './keys.js';

export const registerInteractionActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'hover',
        aliases: ['hover_element'],
        description: 'moves the mouse to hover over an element',
        errorPrefix: 'Error hovering over element',
        run: async (element) => {
            await getDriver().actions().move({ origin: element }).perform();
            return 'Hovered over element';
        }
    });

    defineElementTool(server, {
        name: 'drag_and_drop',
        description: 'drags an element and drops it onto another element',
        input: {
            targetBy: locatorStrategy.describe('Locator strategy to find target element'),
            targetValue: z.string().describe('Value for the target locator strategy')
        },
        errorPrefix: 'Error performing drag and drop',
        run: async (source, { targetBy, targetValue }, { timeout }) => {
            const target = await waitForElement({ by: targetBy, value: targetValue, timeout });
            await getDriver().actions().dragAndDrop(source, target).perform();
            return 'Drag and drop completed';
        }
    });

    defineElementTool(server, {
        name: 'double_click',
        description: 'performs a double click on an element',
        errorPrefix: 'Error performing double click',
        run: async (element) => {
            await getDriver().actions().doubleClick(element).perform();
            return 'Double click performed';
        }
    });

    defineElementTool(server, {
        name: 'right_click',
        description: 'performs a right click (context click) on an element',
        errorPrefix: 'Error performing right click',
        run: async (element) => {
            await getDriver().actions().contextClick(element).perform();
            return 'Right click performed';
        }
    });

    defineTool(server, {
        name: 'press_key',
        description: 'simulates pressing a keyboard key',
        input: {
            key: z.string().describe("Key to press (e.g., 'Enter', 'Tab', 'a', etc.)")
        },
        errorPrefix: 'Error pressing key',
        run: async ({ key }) => {
            const keyCode = toKeyCode(key);
            await getDriver().actions().keyDown(keyCode).keyUp(keyCode).perform();
            return `Key '${key}' pressed`;
        }
    });

    defineTool(server, {
        name: 'send_key_combination',
        description: 'sends keyboard combinations like Ctrl+C, Ctrl+V, etc.',
        input: {
            keys: z.array(z.string()).describe("Array of keys to press simultaneously (e.g., ['Control', 'c'])")
        },
        errorPrefix: 'Error sending key combination',
        run: async ({ keys }) => {
            const keyCodes = keys.map(toKeyCode);
            const actions = getDriver().actions();
            keyCodes.forEach(keyCode => actions.keyDown(keyCode));
            keyCodes.toReversed().forEach(keyCode => actions.keyUp(keyCode));
            await actions.perform();
            return `Key combination ${keys.join('+')} sent`;
        }
    });
};

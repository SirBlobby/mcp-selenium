import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool } from '../../core/tool.js';

export const registerElementStateActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'get_element_attribute',
        description: 'gets an attribute value from an element',
        input: {
            attribute: z.string().describe('Name of the attribute to get')
        },
        errorPrefix: 'Error getting attribute',
        run: async (element, { attribute }) => `${attribute}: ${await element.getAttribute(attribute)}`
    });

    defineElementTool(server, {
        name: 'get_element_css_property',
        description: 'gets a CSS property value from an element',
        input: {
            property: z.string().describe('Name of the CSS property to get')
        },
        errorPrefix: 'Error getting CSS property',
        run: async (element, { property }) => `${property}: ${await element.getCssValue(property)}`
    });

    defineElementTool(server, {
        name: 'is_element_displayed',
        description: 'checks if an element is displayed on the page',
        errorPrefix: 'Error checking if element is displayed',
        run: async (element) => `Element is ${await element.isDisplayed() ? 'displayed' : 'not displayed'}`
    });

    defineElementTool(server, {
        name: 'is_element_enabled',
        description: 'checks if an element is enabled',
        errorPrefix: 'Error checking if element is enabled',
        run: async (element) => `Element is ${await element.isEnabled() ? 'enabled' : 'disabled'}`
    });

    defineElementTool(server, {
        name: 'is_element_selected',
        description: 'checks if an element is selected (for checkboxes, radio buttons, etc.)',
        errorPrefix: 'Error checking if element is selected',
        run: async (element) => `Element is ${await element.isSelected() ? 'selected' : 'not selected'}`
    });

    defineElementTool(server, {
        name: 'get_element_source',
        description: 'gets the HTML source code of an element and all its child elements',
        errorPrefix: 'Error getting element source',
        run: async (element) => await element.getAttribute('outerHTML') || 'No HTML content found'
    });

    defineElementTool(server, {
        name: 'highlight_element',
        description: 'highlights an element by adding a red 3px border',
        input: {
            duration: z.number().optional().describe('Duration in milliseconds to keep highlight')
        },
        errorPrefix: 'Error highlighting element',
        run: async (element, { duration = 3000 }) => {
            await runScript(`
                const element = arguments[0];
                const originalBorder = element.style.border;
                element.style.border = '3px solid red';
                setTimeout(() => { element.style.border = originalBorder; }, arguments[1]);
            `, element, duration);
            return `Element highlighted with red border for ${duration}ms`;
        }
    });
};

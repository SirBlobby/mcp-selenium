import type { McpServer } from '@modelcontextprotocol/server';
import type { WebElement } from 'selenium-webdriver';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool, toJson } from '../../core/tool.js';

const SELECT_OPTION_SCRIPT = `
    const [select, matchBy, expected] = arguments;
    const options = Array.from(select.options);
    const index = matchBy === 'index'
        ? expected
        : options.findIndex(option => option[matchBy] === expected);
    if (index < 0 || index >= options.length) {
        return false;
    }
    select.selectedIndex = index;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
`;

const selectOption = async (
    selectElement: WebElement,
    matchBy: 'text' | 'value' | 'index',
    expected: string | number
): Promise<void> => {
    if (!await runScript<boolean>(SELECT_OPTION_SCRIPT, selectElement, matchBy, expected)) {
        throw new Error(`No option found with ${matchBy}: ${expected}`);
    }
};

export const registerSelectActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'select_option_by_text',
        description: 'selects an option in a select element by its visible text',
        input: {
            optionText: z.string().describe('Visible text of the option to select')
        },
        errorPrefix: 'Error selecting option',
        run: async (element, { optionText }) => {
            await selectOption(element, 'text', optionText);
            return `Selected option with text: "${optionText}"`;
        }
    });

    defineElementTool(server, {
        name: 'select_option_by_value',
        description: 'selects an option in a select element by its value attribute',
        input: {
            optionValue: z.string().describe('Value attribute of the option to select')
        },
        errorPrefix: 'Error selecting option by value',
        run: async (element, { optionValue }) => {
            await selectOption(element, 'value', optionValue);
            return `Selected option with value: "${optionValue}"`;
        }
    });

    defineElementTool(server, {
        name: 'select_option_by_index',
        description: 'selects an option in a select element by its index',
        input: {
            index: z.number().describe('Index of the option to select (0-based)')
        },
        errorPrefix: 'Error selecting option by index',
        run: async (element, { index }) => {
            await selectOption(element, 'index', index);
            return `Selected option at index: ${index}`;
        }
    });

    defineElementTool(server, {
        name: 'get_select_options',
        description: 'gets all available options from a select element',
        errorPrefix: 'Error getting select options',
        run: async (element) => toJson(await runScript(`
            return Array.from(arguments[0].options).map((option, index) => ({
                index,
                text: option.text,
                value: option.value,
                selected: option.selected
            }));
        `, element))
    });

    defineElementTool(server, {
        name: 'get_selected_option',
        description: 'gets the currently selected option from a select element',
        errorPrefix: 'Error getting selected option',
        run: async (element) => {
            const selectedOption = await runScript(`
                const select = arguments[0];
                const index = select.selectedIndex;
                if (index < 0) {
                    return null;
                }
                return { index, text: select.options[index].text, value: select.options[index].value };
            `, element);
            return selectedOption ? toJson(selectedOption) : 'No option selected';
        }
    });
};

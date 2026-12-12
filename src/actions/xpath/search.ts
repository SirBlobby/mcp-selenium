import type { McpServer } from '@modelcontextprotocol/server';
import { By } from 'selenium-webdriver';
import * as z from 'zod';
import { waitForAllLocated, waitForLocator } from '../../core/locators.js';
import { timeoutSchema } from '../../core/schemas.js';
import { defineTool } from '../../core/tool.js';
import { toXPathLiteral } from './literal.js';

const waitForXPath = (xpath: string, timeout?: number) => waitForLocator(By.xpath(xpath), timeout);

const buildAttributeCondition = (attribute: string, value: string, operator: string): string => {
    const literal = toXPathLiteral(value);
    switch (operator) {
        case 'contains':
            return `contains(@${attribute}, ${literal})`;
        case 'starts-with':
            return `starts-with(@${attribute}, ${literal})`;
        case 'ends-with':
            return `substring(@${attribute}, string-length(@${attribute}) - string-length(${literal}) + 1) = ${literal}`;
        default:
            return `@${attribute}=${literal}`;
    }
};

export const registerXPathSearchActions = (server: McpServer) => {
    defineTool(server, {
        name: 'find_elements_by_xpath',
        description: 'finds multiple elements using XPath',
        input: {
            xpath: z.string().describe('XPath expression to find elements'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error finding elements',
        run: async ({ xpath, timeout }) => {
            const elements = await waitForAllLocated(By.xpath(xpath), timeout);
            return `Found ${elements.length} elements matching XPath: ${xpath}`;
        }
    });

    defineTool(server, {
        name: 'get_element_attribute_by_xpath',
        description: 'gets an attribute value from an element using XPath',
        input: {
            xpath: z.string().describe('XPath expression to find element'),
            attribute: z.string().describe('Name of the attribute to get'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error getting attribute',
        run: async ({ xpath, attribute, timeout }) => {
            const element = await waitForXPath(xpath, timeout);
            return `${attribute}: ${await element.getAttribute(attribute)}`;
        }
    });

    defineTool(server, {
        name: 'click_element_by_xpath_text',
        description: 'clicks an element containing specific text using XPath',
        input: {
            text: z.string().describe('Text content to search for'),
            tag: z.string().optional().describe('HTML tag to search within (default: any)'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error clicking element',
        run: async ({ text, tag = '*', timeout }) => {
            const element = await waitForXPath(`//${tag}[contains(text(), ${toXPathLiteral(text)})]`, timeout);
            await element.click();
            return `Clicked element containing text: "${text}"`;
        }
    });

    defineTool(server, {
        name: 'find_element_by_xpath_attribute',
        description: 'finds an element by XPath using attribute criteria',
        input: {
            tag: z.string().describe('HTML tag to search for'),
            attribute: z.string().describe('Attribute name'),
            value: z.string().describe('Attribute value'),
            operator: z.enum(['equals', 'contains', 'starts-with', 'ends-with']).optional().describe('Comparison operator'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error finding element',
        run: async ({ tag, attribute, value, operator = 'equals', timeout }) => {
            await waitForXPath(`//${tag}[${buildAttributeCondition(attribute, value, operator)}]`, timeout);
            return `Found element with ${attribute} ${operator} "${value}"`;
        }
    });

    defineTool(server, {
        name: 'find_parent_element',
        description: 'finds the parent element of a given element using XPath',
        input: {
            childXpath: z.string().describe('XPath expression to find the child element'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error finding parent element',
        run: async ({ childXpath, timeout }) => {
            await waitForXPath(`(${childXpath})/..`, timeout);
            return `Found parent element of: ${childXpath}`;
        }
    });

    defineTool(server, {
        name: 'find_sibling_element',
        description: 'finds a sibling element using XPath',
        input: {
            baseXpath: z.string().describe('XPath expression to find the base element'),
            direction: z.enum(['following', 'preceding']).describe('Direction to search for sibling'),
            tag: z.string().optional().describe('HTML tag of the sibling (default: any)'),
            position: z.number().optional().describe('Position of the sibling (1-based index)'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error finding sibling element',
        run: async ({ baseXpath, direction, tag = '*', position = 1, timeout }) => {
            await waitForXPath(`(${baseXpath})/${direction}-sibling::${tag}[${position}]`, timeout);
            return `Found ${direction} sibling element at position ${position}`;
        }
    });

    defineTool(server, {
        name: 'find_element_by_xpath_index',
        description: 'finds an element by XPath at a specific index',
        input: {
            xpath: z.string().describe('Base XPath expression'),
            index: z.number().describe('Index of the element (1-based)'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error finding element at index',
        run: async ({ xpath, index, timeout }) => {
            await waitForXPath(`(${xpath})[${index}]`, timeout);
            return `Found element at index ${index}: ${xpath}`;
        }
    });
};

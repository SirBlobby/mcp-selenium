import type { McpServer } from '@modelcontextprotocol/server';
import type { WebElement } from 'selenium-webdriver';
import * as z from 'zod';
import { getLocator, runScript, waitForAllLocated } from '../../core/locators.js';
import { locatorSchema } from '../../core/schemas.js';
import { defineElementTool, defineTool } from '../../core/tool.js';

const GET_XPATH_SCRIPT = `
    const quote = text => text.includes('"') ? "'" + text + "'" : '"' + text + '"';
    function getXPath(element) {
        if (element.id) {
            return '//*[@id=' + quote(element.id) + ']';
        }
        if (element === document.documentElement) {
            return '/html';
        }
        if (element === document.body) {
            return '/html/body';
        }
        const sameTagSiblings = Array.from(element.parentNode.children)
            .filter(sibling => sibling.tagName === element.tagName);
        const position = sameTagSiblings.indexOf(element) + 1;
        return getXPath(element.parentNode) + '/' + element.tagName.toLowerCase() + '[' + position + ']';
    }
    return arguments[0].map(getXPath);
`;

const getXPaths = (elements: WebElement[]): Promise<string[]> =>
    runScript<string[]>(GET_XPATH_SCRIPT, elements);

export const registerXPathGenerateActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'get_element_xpath',
        description: 'gets the XPath of an element',
        errorPrefix: 'Error getting element XPath',
        run: async (element) => {
            const [xpath] = await getXPaths([element]);
            return `Element XPath: ${xpath}`;
        }
    });

    defineTool(server, {
        name: 'get_elements_xpath',
        description: 'gets the XPath of multiple elements',
        input: {
            ...locatorSchema,
            includeText: z.boolean().optional().describe('Include element text in the result')
        },
        errorPrefix: 'Error getting elements XPath',
        run: async (args) => {
            const elements = await waitForAllLocated(getLocator(args), args.timeout);
            const xpaths = await getXPaths(elements);
            const lines = args.includeText
                ? await Promise.all(elements.map(async (element, index) =>
                    `${xpaths[index]} - Text: "${await element.getText()}"`))
                : xpaths;
            return `Found ${elements.length} elements:\n${lines.join('\n')}`;
        }
    });
};

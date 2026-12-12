import type { McpServer } from '@modelcontextprotocol/server';
import { By } from 'selenium-webdriver';
import * as z from 'zod';
import { runScript, waitForLocator } from '../../core/locators.js';
import { timeoutSchema } from '../../core/schemas.js';
import { defineTool } from '../../core/tool.js';

const resultTypeCodes = { number: 1, string: 2, boolean: 3, elements: 7 };

const waitIfRequested = async (xpath: string, timeout?: number): Promise<void> => {
    if (timeout !== undefined) {
        await waitForLocator(By.xpath(xpath), timeout);
    }
};

const readMatchingNodes = (xpath: string, readNodeBody: string): Promise<string[]> =>
    runScript<string[]>(`
        const snapshot = document.evaluate(arguments[0], document, null, XPathResult.ORDERED_NODE_SNAPSHOT_TYPE, null);
        const nodes = Array.from({ length: snapshot.snapshotLength }, (_, index) => snapshot.snapshotItem(index));
        ${readNodeBody}
    `, xpath);

export const registerXPathActions = (server: McpServer) => {
    defineTool(server, {
        name: 'evaluate_xpath',
        description: 'evaluates an XPath expression and returns the result',
        input: {
            xpath: z.string().describe('XPath expression to evaluate'),
            resultType: z.enum(['string', 'number', 'boolean', 'elements']).optional().describe('Expected result type'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error evaluating XPath',
        run: async ({ xpath, resultType, timeout }) => {
            if (resultType === 'elements') {
                await waitIfRequested(xpath, timeout);
            }
            const result = await runScript(`
                const result = document.evaluate(arguments[0], document, null, arguments[1], null);
                const describeNode = node => node.tagName || node.nodeType;
                switch (result.resultType) {
                    case XPathResult.NUMBER_TYPE:
                        return result.numberValue;
                    case XPathResult.STRING_TYPE:
                        return result.stringValue;
                    case XPathResult.BOOLEAN_TYPE:
                        return result.booleanValue;
                    case XPathResult.ORDERED_NODE_SNAPSHOT_TYPE:
                        return Array.from(
                            { length: result.snapshotLength },
                            (_, index) => describeNode(result.snapshotItem(index))
                        );
                    default: {
                        const nodes = [];
                        for (let node = result.iterateNext(); node; node = result.iterateNext()) {
                            nodes.push(describeNode(node));
                        }
                        return nodes;
                    }
                }
            `, xpath, resultType ? resultTypeCodes[resultType] : 0);
            return `XPath result: ${JSON.stringify(result)}`;
        }
    });

    defineTool(server, {
        name: 'count_elements_by_xpath',
        description: 'counts the number of elements matching an XPath expression',
        input: {
            xpath: z.string().describe('XPath expression to count'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error counting elements',
        run: async ({ xpath, timeout }) => {
            await waitIfRequested(xpath, timeout).catch(() => undefined);
            const matches = await readMatchingNodes(xpath, 'return nodes.map(node => node.nodeName);');
            return `Found ${matches.length} elements matching XPath: ${xpath}`;
        }
    });

    defineTool(server, {
        name: 'get_xpath_text_content',
        description: 'gets the text content of all elements matching an XPath expression',
        input: {
            xpath: z.string().describe('XPath expression to find elements'),
            separator: z.string().optional().describe('Separator for multiple text values'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error getting text content',
        run: async ({ xpath, separator = ' | ', timeout }) => {
            await waitIfRequested(xpath, timeout);
            const texts = await readMatchingNodes(xpath, "return nodes.map(node => node.textContent || '');");
            return texts.join(separator) || 'No text content found';
        }
    });

    defineTool(server, {
        name: 'get_element_source_by_xpath',
        description: 'gets the HTML source code of elements matching an XPath expression',
        input: {
            xpath: z.string().describe('XPath expression to find elements'),
            includeChildren: z.boolean().optional().describe('Whether to include child elements (default: true)'),
            timeout: timeoutSchema
        },
        errorPrefix: 'Error getting element source',
        run: async ({ xpath, includeChildren = true, timeout }) => {
            await waitIfRequested(xpath, timeout);
            const sources = await readMatchingNodes(xpath, `
                return nodes
                    .filter(node => node.nodeType === Node.ELEMENT_NODE)
                    .map(node => ${includeChildren ? 'node.outerHTML' : 'node.cloneNode(false).outerHTML'});
            `);
            return sources.join('\n\n') || 'No HTML content found';
        }
    });
};

import type { McpServer } from '@modelcontextprotocol/server';
import type { WebDriver } from 'selenium-webdriver';
import * as z from 'zod';
import { getDriver } from '../../core/session.js';
import { defineTool, toJson } from '../../core/tool.js';

interface NetworkConditions {
    offline: boolean;
    latency: number;
    download_throughput: number;
    upload_throughput: number;
}

type ChromiumDriver = WebDriver & {
    sendAndGetDevToolsCommand(command: string, params: object): Promise<unknown>;
    setNetworkConditions(conditions: NetworkConditions): Promise<void>;
    deleteNetworkConditions(): Promise<void>;
};

const getChromiumDriver = (): ChromiumDriver => {
    const driver = getDriver();
    if (!('sendAndGetDevToolsCommand' in driver)) {
        throw new Error('This tool only works in Chrome and Edge');
    }
    return driver as ChromiumDriver;
};

export const registerChromiumActions = (server: McpServer) => {
    defineTool(server, {
        name: 'execute_cdp_command',
        description: 'runs a Chrome DevTools Protocol command (Chrome, Edge)',
        input: {
            command: z.string().describe("CDP method, e.g. 'Network.setUserAgentOverride'"),
            params: z.record(z.string(), z.any()).optional().describe('CDP command parameters')
        },
        errorPrefix: 'Error executing CDP command',
        run: async ({ command, params = {} }) =>
            toJson(await getChromiumDriver().sendAndGetDevToolsCommand(command, params))
    });

    defineTool(server, {
        name: 'set_network_conditions',
        description: 'simulates offline, latency or throttled network (Chrome, Edge)',
        input: {
            offline: z.boolean().optional().describe('Simulate being offline'),
            latencyMs: z.number().optional().describe('Added latency in milliseconds'),
            downloadBytesPerSecond: z.number().optional().describe('Download limit'),
            uploadBytesPerSecond: z.number().optional().describe('Upload limit')
        },
        errorPrefix: 'Error setting network conditions',
        run: async ({ offline = false, latencyMs = 0, downloadBytesPerSecond = -1, uploadBytesPerSecond = -1 }) => {
            await getChromiumDriver().setNetworkConditions({
                offline,
                latency: latencyMs,
                download_throughput: downloadBytesPerSecond,
                upload_throughput: uploadBytesPerSecond
            });
            return 'Network conditions set';
        }
    });

    defineTool(server, {
        name: 'clear_network_conditions',
        description: 'removes simulated network conditions (Chrome, Edge)',
        input: {},
        errorPrefix: 'Error clearing network conditions',
        run: async () => {
            await getChromiumDriver().deleteNetworkConditions();
            return 'Network conditions cleared';
        }
    });
};

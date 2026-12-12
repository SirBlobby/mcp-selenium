import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { defineTool, toJson } from '../../core/tool.js';
import { getNetworkMonitor } from '../../network/index.js';

export const registerNetworkCaptureActions = (server: McpServer) => {
    defineTool(server, {
        name: 'start_network_capture',
        description: 'starts recording network traffic (Chrome, Edge, Firefox)',
        input: {},
        errorPrefix: 'Error starting network capture',
        run: async () => {
            const monitor = await getNetworkMonitor();
            await monitor.startCapture();
            return 'Network capture started';
        }
    });

    defineTool(server, {
        name: 'stop_network_capture',
        description: 'stops recording network traffic',
        input: {},
        errorPrefix: 'Error stopping network capture',
        run: async () => {
            const monitor = await getNetworkMonitor();
            monitor.isCapturing = false;
            return 'Network capture stopped';
        }
    });

    defineTool(server, {
        name: 'get_network_logs',
        description: 'gets recorded network requests and responses',
        input: {
            urlContains: z.string().optional().describe('Only include URLs containing this text'),
            method: z.string().optional().describe('Only include this HTTP method'),
            status: z.number().optional().describe('Only include this response status'),
            includeHeaders: z.boolean().optional().describe('Include request and response headers (default: false)'),
            limit: z.number().int().positive().optional().describe('Maximum number of most recent entries (default: 50)')
        },
        errorPrefix: 'Error getting network logs',
        run: async ({ includeHeaders = false, limit = 50, ...filter }) => {
            const monitor = await getNetworkMonitor();
            const entries = monitor.traffic.find(filter).slice(-limit);
            return toJson(includeHeaders
                ? entries
                : entries.map(({ requestHeaders, responseHeaders, ...entry }) => entry));
        }
    });

    defineTool(server, {
        name: 'get_response_body',
        description: 'gets the response body of a captured request',
        input: {
            requestId: z.string().describe('requestId from get_network_logs')
        },
        errorPrefix: 'Error getting response body',
        run: async ({ requestId }) => {
            const monitor = await getNetworkMonitor();
            return monitor.getResponseBody(requestId);
        }
    });

    defineTool(server, {
        name: 'clear_network_logs',
        description: 'clears recorded network traffic',
        input: {},
        errorPrefix: 'Error clearing network logs',
        run: async () => {
            const monitor = await getNetworkMonitor();
            monitor.traffic.clear();
            return 'Network logs cleared';
        }
    });
};

#!/usr/bin/env node

import { McpServer } from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { registerAllActions } from './actions/index.js';
import { closeAllSessions } from './core/session.js';

const server = new McpServer({
    name: 'MCP Selenium',
    version: '1.0.4'
});

registerAllActions(server);

let isShuttingDown = false;

const shutdown = async (): Promise<void> => {
    if (isShuttingDown) {
        return;
    }
    isShuttingDown = true;
    await closeAllSessions();
    process.exit(0);
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
process.on('SIGHUP', shutdown);
process.stdin.on('end', shutdown);

server.connect(new StdioServerTransport()).catch((error: unknown) => {
    console.error('Error starting MCP Selenium server:', error);
    process.exit(1);
});

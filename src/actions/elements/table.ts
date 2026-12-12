import type { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod';
import { runScript } from '../../core/locators.js';
import { defineElementTool, toJson } from '../../core/tool.js';

const cellPositionSchema = {
    row: z.number().describe('Row index (0-based)'),
    column: z.number().describe('Column index (0-based)')
};

export const registerTableActions = (server: McpServer) => {
    defineElementTool(server, {
        name: 'get_table_data',
        description: 'extracts data from a table element',
        input: {
            includeHeaders: z.boolean().optional().describe('Whether to include header row (default: true)')
        },
        errorPrefix: 'Error extracting table data',
        run: async (table, { includeHeaders = true }) => toJson(await runScript(`
            const [table, includeHeaders] = arguments;
            const rows = Array.from(table.rows);
            const readRow = row => Array.from(row.cells).map(cell => cell.textContent.trim());
            const firstRow = rows[0];
            const hasHeaderRow = Boolean(firstRow) && (
                firstRow.parentElement.tagName === 'THEAD'
                || Array.from(firstRow.cells).every(cell => cell.tagName === 'TH')
            );
            return {
                headers: hasHeaderRow && includeHeaders ? readRow(firstRow) : [],
                data: rows.slice(hasHeaderRow ? 1 : 0).map(readRow).filter(cells => cells.length > 0)
            };
        `, table, includeHeaders))
    });

    defineElementTool(server, {
        name: 'get_table_cell',
        description: 'gets the content of a specific table cell by row and column',
        input: cellPositionSchema,
        errorPrefix: 'Error getting table cell',
        run: async (table, { row, column }) => {
            const content = await runScript<string | null>(`
                const cell = arguments[0].rows[arguments[1]]?.cells[arguments[2]];
                return cell ? cell.textContent.trim() : null;
            `, table, row, column);
            return content ?? `Cell at row ${row}, column ${column} not found`;
        }
    });

    defineElementTool(server, {
        name: 'click_table_cell',
        description: 'clicks on a specific table cell by row and column',
        input: cellPositionSchema,
        errorPrefix: 'Error clicking table cell',
        run: async (table, { row, column }) => {
            const wasClicked = await runScript<boolean>(`
                const cell = arguments[0].rows[arguments[1]]?.cells[arguments[2]];
                cell?.click();
                return Boolean(cell);
            `, table, row, column);
            if (!wasClicked) {
                throw new Error(`Cell at row ${row}, column ${column} not found`);
            }
            return `Clicked cell at row ${row}, column ${column}`;
        }
    });

    defineElementTool(server, {
        name: 'get_table_row_count',
        description: 'gets the number of rows in a table',
        errorPrefix: 'Error getting table row count',
        run: async (table) => `Table has ${await runScript<number>('return arguments[0].rows.length;', table)} rows`
    });

    defineElementTool(server, {
        name: 'get_table_column_count',
        description: 'gets the number of columns in a table',
        errorPrefix: 'Error getting table column count',
        run: async (table) => {
            const columnCount = await runScript<number>('return arguments[0].rows[0]?.cells.length ?? 0;', table);
            return `Table has ${columnCount} columns`;
        }
    });

    defineElementTool(server, {
        name: 'find_table_row_by_text',
        description: 'finds a table row that contains specific text in any cell',
        input: {
            searchText: z.string().describe('Text to search for in table rows'),
            columnIndex: z.number().optional().describe('Specific column to search in (optional)')
        },
        errorPrefix: 'Error finding table row',
        run: async (table, { searchText, columnIndex }) => {
            const rowIndex = await runScript<number>(`
                const [table, searchText, columnIndex] = arguments;
                return Array.from(table.rows).findIndex(row => {
                    const cells = columnIndex === null ? Array.from(row.cells) : [row.cells[columnIndex]];
                    return cells.some(cell => cell?.textContent.includes(searchText));
                });
            `, table, searchText, columnIndex ?? null);
            return rowIndex >= 0
                ? `Found text "${searchText}" in row ${rowIndex}`
                : `Text "${searchText}" not found in table`;
        }
    });
};

import * as z from 'zod';
import { locatorStrategies } from './locators.js';

export const locatorStrategy = z.enum(locatorStrategies);

export const timeoutSchema = z.number().optional().describe('Maximum time to wait for element in milliseconds');

export const locatorSchema = {
    by: locatorStrategy.describe('Locator strategy to find element'),
    value: z.string().describe('Value for the locator strategy'),
    timeout: timeoutSchema
};

export const browserOptionsSchema = z.object({
    headless: z.boolean().optional().describe('Run in headless mode (Chrome, Edge, Firefox)'),
    arguments: z.array(z.string()).optional().describe('Additional browser arguments (Chrome, Edge, Firefox, IE)'),
    networking: z.boolean().optional().describe('Enable WebDriver BiDi for network tools (Chrome, Edge, Firefox, default: true)'),
    technologyPreview: z.boolean().optional().describe('Use Safari Technology Preview (Safari)'),
    edgePath: z.string().optional().describe('Path to msedge.exe to run IE mode in Edge (IE)')
}).optional().describe('Browser options');

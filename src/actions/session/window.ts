import type { McpServer } from '@modelcontextprotocol/server';
import { By } from 'selenium-webdriver';
import * as z from 'zod';
import { closeCurrentSession, getDriver } from '../../core/session.js';
import { defineTool } from '../../core/tool.js';

const findFrame = (nameOrId: string) => {
    const escaped = nameOrId.replace(/["\\]/g, '\\$&');
    const selector = ['iframe', 'frame']
        .flatMap(tag => [`${tag}[id="${escaped}"]`, `${tag}[name="${escaped}"]`])
        .join(', ');
    return getDriver().findElement(By.css(selector));
};

const switchToMatchingWindow = async (
    readProperty: () => Promise<string>,
    expected: string,
    partial: boolean
): Promise<string | null> => {
    const driver = getDriver();
    const originalHandle = await driver.getWindowHandle();

    for (const handle of await driver.getAllWindowHandles()) {
        await driver.switchTo().window(handle);
        const actual = await readProperty();
        const matches = partial
            ? actual.toLowerCase().includes(expected.toLowerCase())
            : actual === expected;
        if (matches) {
            return actual;
        }
    }

    await driver.switchTo().window(originalHandle);
    return null;
};

export const registerWindowActions = (server: McpServer) => {
    defineTool(server, {
        name: 'switch_to_frame',
        description: 'switches to a frame by index, id or name',
        input: {
            id: z.union([z.string(), z.number()]).describe('Index, id or name of the frame')
        },
        errorPrefix: 'Error switching to frame',
        run: async ({ id }) => {
            const frame = typeof id === 'number' ? id : await findFrame(id);
            await getDriver().switchTo().frame(frame);
            return `Switched to frame ${id}`;
        }
    });

    defineTool(server, {
        name: 'switch_to_default_content',
        description: 'switches back to the main document',
        input: {},
        errorPrefix: 'Error switching to default content',
        run: async () => {
            await getDriver().switchTo().defaultContent();
            return 'Switched to default content';
        }
    });

    defineTool(server, {
        name: 'switch_to_window',
        description: 'switches to a window by handle',
        input: {
            handle: z.string().describe('Window handle to switch to')
        },
        errorPrefix: 'Error switching to window',
        run: async ({ handle }) => {
            await getDriver().switchTo().window(handle);
            return `Switched to window ${handle}`;
        }
    });

    defineTool(server, {
        name: 'get_window_handles',
        description: 'gets all window handles',
        input: {},
        errorPrefix: 'Error getting window handles',
        run: async () => JSON.stringify(await getDriver().getAllWindowHandles())
    });

    defineTool(server, {
        name: 'switch_to_window_by_title',
        description: 'switches to a window/tab by its title',
        input: {
            title: z.string().describe('Title of the window/tab to switch to'),
            partial: z.boolean().optional().describe('Whether to match partial title (default: false)')
        },
        errorPrefix: 'Error switching to window by title',
        run: async ({ title, partial = false }) => {
            const match = await switchToMatchingWindow(async () => getDriver().getTitle(), title, partial);
            return match === null
                ? `No window found with title: "${title}"`
                : `Switched to window with title: "${match}"`;
        }
    });

    defineTool(server, {
        name: 'switch_to_window_by_url',
        description: 'switches to a window/tab by its URL',
        input: {
            url: z.string().describe('URL of the window/tab to switch to'),
            partial: z.boolean().optional().describe('Whether to match partial URL (default: false)')
        },
        errorPrefix: 'Error switching to window by URL',
        run: async ({ url, partial = false }) => {
            const match = await switchToMatchingWindow(async () => getDriver().getCurrentUrl(), url, partial);
            return match === null
                ? `No window found with URL: "${url}"`
                : `Switched to window with URL: "${match}"`;
        }
    });

    defineTool(server, {
        name: 'maximize_window',
        description: 'maximizes the current window',
        input: {},
        errorPrefix: 'Error maximizing window',
        run: async () => {
            await getDriver().manage().window().maximize();
            return 'Window maximized';
        }
    });

    defineTool(server, {
        name: 'get_window_size',
        description: 'gets the current window size',
        input: {},
        errorPrefix: 'Error getting window size',
        run: async () => {
            const { width, height } = await getDriver().manage().window().getRect();
            return `Window size: ${width}x${height}`;
        }
    });

    defineTool(server, {
        name: 'set_window_size',
        description: 'sets the window size',
        input: {
            width: z.number().describe('Window width in pixels'),
            height: z.number().describe('Window height in pixels')
        },
        errorPrefix: 'Error setting window size',
        run: async ({ width, height }) => {
            await getDriver().manage().window().setRect({ width, height });
            return `Window size set to ${width}x${height}`;
        }
    });

    defineTool(server, {
        name: 'close_window',
        description: 'closes the current window',
        input: {},
        errorPrefix: 'Error closing window',
        run: async () => {
            const driver = getDriver();
            const currentHandle = await driver.getWindowHandle();
            const [nextHandle] = (await driver.getAllWindowHandles()).filter(handle => handle !== currentHandle);

            if (!nextHandle) {
                await closeCurrentSession();
                return 'Last window closed and browser session ended';
            }

            await driver.close();
            await driver.switchTo().window(nextHandle);
            return `Window closed, switched to window ${nextHandle}`;
        }
    });
};

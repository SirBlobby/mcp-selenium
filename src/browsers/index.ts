import type { WebDriver } from 'selenium-webdriver';
import { startChrome, startEdge, startFirefox } from './bidiBrowsers.js';
import { startInternetExplorer, startSafari } from './classicBrowsers.js';
import type { BrowserOptions } from './options.js';

const browserStarters = {
    chrome: startChrome,
    firefox: startFirefox,
    edge: startEdge,
    safari: startSafari,
    ie: startInternetExplorer
};

export type BrowserName = keyof typeof browserStarters;

export const browserNames = Object.keys(browserStarters) as [BrowserName, ...BrowserName[]];

export const startDriver = (browser: BrowserName, options: BrowserOptions): Promise<WebDriver> =>
    browserStarters[browser](options);

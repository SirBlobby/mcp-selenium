import { Browser, Builder, Capabilities, WebDriver } from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome.js';
import { Options as EdgeOptions } from 'selenium-webdriver/edge.js';
import { Options as FirefoxOptions } from 'selenium-webdriver/firefox.js';
import type { BrowserOptions } from './options.js';

type ConfigurableOptions = Capabilities & { addArguments(...values: string[]): unknown };

const configure = <Options extends ConfigurableOptions>(
    driverOptions: Options,
    { headless, arguments: extraArguments = [], networking = true }: BrowserOptions,
    headlessArgument: string
): Options => {
    if (headless) {
        driverOptions.addArguments(headlessArgument);
    }
    if (extraArguments.length > 0) {
        driverOptions.addArguments(...extraArguments);
    }
    if (networking) {
        driverOptions.set('webSocketUrl', true);
    }
    return driverOptions;
};

export const startChrome = async (options: BrowserOptions): Promise<WebDriver> =>
    new Builder()
        .forBrowser(Browser.CHROME)
        .setChromeOptions(configure(new ChromeOptions(), options, '--headless=new'))
        .build();

export const startEdge = async (options: BrowserOptions): Promise<WebDriver> =>
    new Builder()
        .forBrowser(Browser.EDGE)
        .setEdgeOptions(configure(new EdgeOptions(), options, '--headless=new'))
        .build();

export const startFirefox = async (options: BrowserOptions): Promise<WebDriver> =>
    new Builder()
        .forBrowser(Browser.FIREFOX)
        .setFirefoxOptions(configure(new FirefoxOptions(), options, '--headless'))
        .build();

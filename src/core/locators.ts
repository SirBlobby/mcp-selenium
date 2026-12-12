import { By, Locator, until, WebElement } from 'selenium-webdriver';
import { getDriver } from './session.js';

const DEFAULT_TIMEOUT = 10000;

const locatorFactories = {
    id: (value: string): Locator => By.id(value),
    css: (value: string): Locator => By.css(value),
    xpath: (value: string): Locator => By.xpath(value),
    name: (value: string): Locator => By.name(value),
    tag: (value: string): Locator => By.css(value),
    class: (value: string): Locator => By.className(value)
};

export type LocatorStrategy = keyof typeof locatorFactories;

export const locatorStrategies = Object.keys(locatorFactories) as [LocatorStrategy, ...LocatorStrategy[]];

export interface ElementQuery {
    by: LocatorStrategy;
    value: string;
    timeout?: number;
}

export const getLocator = ({ by, value }: ElementQuery): Locator => locatorFactories[by](value);

export const waitForLocator = async (locator: Locator, timeout = DEFAULT_TIMEOUT): Promise<WebElement> =>
    await getDriver().wait(until.elementLocated(locator), timeout);

export const waitForAllLocated = async (locator: Locator, timeout = DEFAULT_TIMEOUT): Promise<WebElement[]> =>
    await getDriver().wait(until.elementsLocated(locator), timeout);

export const waitForElement = (query: ElementQuery): Promise<WebElement> =>
    waitForLocator(getLocator(query), query.timeout);

export const runScript = async <Result>(script: string, ...scriptArgs: unknown[]): Promise<Result> =>
    await getDriver().executeScript(script, ...scriptArgs) as Result;

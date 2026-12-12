import { Browser, Builder, WebDriver } from 'selenium-webdriver';
import { Options as IeOptions } from 'selenium-webdriver/ie.js';
import { Options as SafariOptions } from 'selenium-webdriver/safari.js';
import type { BrowserOptions } from './options.js';

interface IeOptionMethods {
    addBrowserCommandSwitches(...switches: string[]): void;
    setEdgeChromium(enabled: boolean): void;
    setEdgePath(path: string): void;
}

export const startSafari = async ({ technologyPreview }: BrowserOptions): Promise<WebDriver> => {
    const safariOptions = new SafariOptions();
    if (technologyPreview) {
        (safariOptions as SafariOptions & { setTechnologyPreview(enabled: boolean): void })
            .setTechnologyPreview(true);
    }

    return new Builder()
        .forBrowser(Browser.SAFARI)
        .setSafariOptions(safariOptions)
        .build();
};

export const startInternetExplorer = async (options: BrowserOptions): Promise<WebDriver> => {
    const ieOptions = new IeOptions();
    const ieMethods = ieOptions as unknown as IeOptionMethods;
    if (options.arguments?.length) {
        ieMethods.addBrowserCommandSwitches(...options.arguments);
    }
    if (options.edgePath) {
        ieMethods.setEdgeChromium(true);
        ieMethods.setEdgePath(options.edgePath);
    }

    return new Builder()
        .forBrowser('internet explorer')
        .setIeOptions(ieOptions)
        .build();
};

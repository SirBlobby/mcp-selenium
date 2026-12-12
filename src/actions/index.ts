import type { McpServer } from '@modelcontextprotocol/server';
import { registerElementActions } from './elements/basic.js';
import { registerInteractionActions } from './elements/interactions.js';
import { registerListActions } from './elements/list.js';
import { registerListSearchActions } from './elements/listSearch.js';
import { registerSelectActions } from './elements/select.js';
import { registerElementStateActions } from './elements/state.js';
import { registerTableActions } from './elements/table.js';
import { registerNetworkCaptureActions } from './network/capture.js';
import { registerChromiumActions } from './network/chromium.js';
import { registerNetworkRuleActions } from './network/rules.js';
import { registerPageActions } from './page/page.js';
import { registerScriptActions } from './page/script.js';
import { registerScrollActions } from './page/scroll.js';
import { registerBrowserActions } from './session/browser.js';
import { registerCookieActions } from './session/cookies.js';
import { registerWindowActions } from './session/window.js';
import { registerXPathActions } from './xpath/evaluate.js';
import { registerXPathGenerateActions } from './xpath/generate.js';
import { registerXPathSearchActions } from './xpath/search.js';

const registrations = [
    registerBrowserActions,
    registerWindowActions,
    registerCookieActions,
    registerElementActions,
    registerElementStateActions,
    registerInteractionActions,
    registerSelectActions,
    registerTableActions,
    registerListActions,
    registerListSearchActions,
    registerPageActions,
    registerScriptActions,
    registerScrollActions,
    registerXPathActions,
    registerXPathSearchActions,
    registerXPathGenerateActions,
    registerNetworkCaptureActions,
    registerNetworkRuleActions,
    registerChromiumActions
];

export const registerAllActions = (server: McpServer): void => {
    registrations.forEach(register => register(server));
};

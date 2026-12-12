import type { WebDriver } from 'selenium-webdriver';
import { closeBidiConnection } from 'selenium-webdriver/lib/bidi_connection.js';
import type { BrowserName } from '../browsers/index.js';
import type { NetworkMonitor } from '../network/monitor.js';

export type SessionId = string;

export interface Session {
    driver: WebDriver;
    browser: BrowserName;
    networkMonitor?: Promise<NetworkMonitor>;
}

const sessions = new Map<SessionId, Session>();
let currentSessionId: SessionId | null = null;

export const getCurrentSessionId = (): SessionId | null => currentSessionId;

export const listSessionIds = (): SessionId[] => [...sessions.keys()];

export const addSession = (driver: WebDriver, browser: BrowserName): SessionId => {
    const sessionId: SessionId = `${browser}_${Date.now()}`;
    sessions.set(sessionId, { driver, browser });
    currentSessionId = sessionId;
    return sessionId;
};

export const getSession = (): Session => {
    const session = currentSessionId ? sessions.get(currentSessionId) : undefined;
    if (!session) {
        throw new Error('No active browser session');
    }
    return session;
};

export const getDriver = (): WebDriver => getSession().driver;

const closeSession = async (sessionId: SessionId): Promise<void> => {
    const session = sessions.get(sessionId);
    if (!session) {
        return;
    }
    sessions.delete(sessionId);
    if (currentSessionId === sessionId) {
        currentSessionId = listSessionIds().at(-1) ?? null;
    }
    await closeBidiConnection(session.driver);
    await session.driver.quit();
};

export const closeCurrentSession = async (): Promise<SessionId> => {
    const sessionId = currentSessionId;
    if (!sessionId) {
        throw new Error('No active browser session');
    }
    await closeSession(sessionId);
    return sessionId;
};

export const closeAllSessions = async (): Promise<void> => {
    const results = await Promise.allSettled(listSessionIds().map(closeSession));
    for (const result of results) {
        if (result.status === 'rejected') {
            console.error('Error closing browser session:', result.reason);
        }
    }
};

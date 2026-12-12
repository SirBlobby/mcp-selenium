import { getSession } from '../core/session.js';
import { NetworkMonitor } from './monitor.js';

export const getNetworkMonitor = (): Promise<NetworkMonitor> => {
    const session = getSession();
    session.networkMonitor ??= NetworkMonitor.create(session.driver).catch(error => {
        session.networkMonitor = undefined;
        throw error;
    });
    return session.networkMonitor;
};

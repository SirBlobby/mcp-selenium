import { RequestData, toHeader } from './protocol.js';

export interface NetworkRule {
    id: number;
    action: 'block' | 'mock' | 'set_headers';
    urlContains: string;
    statusCode?: number;
    headers?: Record<string, string>;
    body?: string;
}

export interface Credentials {
    username: string;
    password: string;
}

interface Command {
    method: string;
    params: object;
}

export const resolveRequest = (request: RequestData, rules: NetworkRule[]): Command => {
    const rule = rules.find(candidate => request.url.includes(candidate.urlContains));
    const requestId = { request: request.request };

    switch (rule?.action) {
        case 'block':
            return { method: 'network.failRequest', params: requestId };
        case 'mock':
            return {
                method: 'network.provideResponse',
                params: {
                    ...requestId,
                    statusCode: rule.statusCode ?? 200,
                    reasonPhrase: 'Mocked',
                    headers: Object.entries(rule.headers ?? {}).map(toHeader),
                    body: { type: 'string', value: rule.body ?? '' }
                }
            };
        case 'set_headers': {
            const overrides = Object.entries(rule.headers ?? {}).map(toHeader);
            const overridden = new Set(overrides.map(header => header.name.toLowerCase()));
            const kept = request.headers.filter(header => !overridden.has(header.name.toLowerCase()));
            return {
                method: 'network.continueRequest',
                params: { ...requestId, headers: [...kept, ...overrides] }
            };
        }
        default:
            return { method: 'network.continueRequest', params: requestId };
    }
};

export const resolveAuth = (requestId: string, credentials: Credentials | undefined): Command => ({
    method: 'network.continueWithAuth',
    params: credentials
        ? {
            request: requestId,
            action: 'provideCredentials',
            credentials: { type: 'password', ...credentials }
        }
        : { request: requestId, action: 'cancel' }
});

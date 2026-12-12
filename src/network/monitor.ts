import type { WebDriver } from 'selenium-webdriver';
import { BidiConnection, getBidiConnection } from 'selenium-webdriver/lib/bidi_connection.js';
import type { NetworkEventParams } from './protocol.js';
import { Credentials, NetworkRule, resolveAuth, resolveRequest } from './rules.js';
import { TrafficLog } from './trafficLog.js';

const NETWORK_EVENTS = [
    'network.beforeRequestSent',
    'network.responseCompleted',
    'network.fetchError',
    'network.authRequired'
];

const MAX_BODY_SIZE = 10_000_000;

export class NetworkMonitor {
    readonly traffic = new TrafficLog();
    isCapturing = false;
    private rules: NetworkRule[] = [];
    private nextRuleId = 1;
    private credentials?: Credentials;
    private authAttempts = new Set<string>();
    private requestIntercept?: string;
    private authIntercept?: string;
    private hasDataCollector = false;

    private constructor(private connection: BidiConnection) {}

    static async create(driver: WebDriver): Promise<NetworkMonitor> {
        const connection = await getBidiConnection(driver);
        await connection.waitForConnection();
        const monitor = new NetworkMonitor(connection);
        connection.socket.on('message', data => monitor.handleMessage(data.toString()));
        await monitor.send('session.subscribe', { events: NETWORK_EVENTS });
        return monitor;
    }

    async startCapture(): Promise<void> {
        this.isCapturing = true;
        if (this.hasDataCollector) {
            return;
        }
        try {
            await this.send('network.addDataCollector', {
                dataTypes: ['response'],
                maxEncodedDataSize: MAX_BODY_SIZE
            });
            this.hasDataCollector = true;
        } catch (error) {
            console.error('Response bodies are unavailable in this browser:', error);
        }
    }

    async getResponseBody(requestId: string): Promise<string> {
        const { bytes } = await this.send('network.getData', { dataType: 'response', request: requestId });
        return bytes.type === 'base64' ? `base64:${bytes.value}` : bytes.value;
    }

    async addRule(rule: Omit<NetworkRule, 'id'>): Promise<NetworkRule> {
        const addedRule = { ...rule, id: this.nextRuleId++ };
        this.requestIntercept ??= await this.addIntercept('beforeRequestSent');
        this.rules.push(addedRule);
        return addedRule;
    }

    async removeRule(ruleId: number): Promise<void> {
        const remaining = this.rules.filter(rule => rule.id !== ruleId);
        if (remaining.length === this.rules.length) {
            throw new Error(`No network rule with id ${ruleId}`);
        }
        this.rules = remaining;
        if (remaining.length === 0 && this.requestIntercept) {
            await this.send('network.removeIntercept', { intercept: this.requestIntercept });
            this.requestIntercept = undefined;
        }
    }

    listRules(): NetworkRule[] {
        return this.rules;
    }

    async setCredentials(credentials: Credentials | undefined): Promise<void> {
        this.credentials = credentials;
        this.authAttempts.clear();
        if (credentials) {
            this.authIntercept ??= await this.addIntercept('authRequired');
        } else if (this.authIntercept) {
            await this.send('network.removeIntercept', { intercept: this.authIntercept });
            this.authIntercept = undefined;
        }
    }

    async setCacheBehavior(cacheBehavior: 'default' | 'bypass'): Promise<void> {
        await this.send('network.setCacheBehavior', { cacheBehavior });
    }

    private async addIntercept(phase: string): Promise<string> {
        const { intercept } = await this.send('network.addIntercept', { phases: [phase] });
        return intercept;
    }

    private async send(method: string, params: object): Promise<any> {
        const reply = await this.connection.send({ method, params });
        if (reply.type === 'error' || reply.error) {
            throw new Error(`${method} failed: ${reply.message ?? reply.error}`);
        }
        return reply.result;
    }

    private handleMessage(message: string): void {
        const { method, params } = JSON.parse(message);
        if (!NETWORK_EVENTS.includes(method)) {
            return;
        }
        const event = params as NetworkEventParams;
        if (this.isCapturing) {
            this.traffic.record(event);
        }
        if (event.isBlocked) {
            this.unblock(method, event).catch(error => console.error('Error resolving blocked request:', error));
        }
    }

    private async unblock(method: string, { request }: NetworkEventParams): Promise<void> {
        if (method === 'network.beforeRequestSent') {
            const command = resolveRequest(request, this.rules);
            await this.send(command.method, command.params);
        } else if (method === 'network.authRequired') {
            const wasAttempted = this.authAttempts.has(request.request);
            this.authAttempts.add(request.request);
            const command = resolveAuth(request.request, wasAttempted ? undefined : this.credentials);
            await this.send(command.method, command.params);
        }
    }
}

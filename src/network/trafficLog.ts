import { NetworkEventParams, toHeaderRecord } from './protocol.js';

const MAX_ENTRIES = 1000;

export interface TrafficEntry {
    requestId: string;
    method: string;
    url: string;
    timestamp: number;
    requestHeaders: Record<string, string>;
    status?: number;
    statusText?: string;
    mimeType?: string;
    fromCache?: boolean;
    responseHeaders?: Record<string, string>;
    errorText?: string;
}

export interface TrafficFilter {
    urlContains?: string;
    method?: string;
    status?: number;
}

export class TrafficLog {
    private entries = new Map<string, TrafficEntry>();

    record(params: NetworkEventParams): void {
        const key = `${params.request.request}:${params.redirectCount}`;
        const entry = this.entries.get(key) ?? this.createEntry(params);

        if (params.response) {
            entry.status = params.response.status;
            entry.statusText = params.response.statusText;
            entry.mimeType = params.response.mimeType;
            entry.fromCache = params.response.fromCache;
            entry.responseHeaders = toHeaderRecord(params.response.headers);
        }
        if (params.errorText) {
            entry.errorText = params.errorText;
        }

        this.entries.set(key, entry);
        if (this.entries.size > MAX_ENTRIES) {
            this.entries.delete(this.entries.keys().next().value!);
        }
    }

    find({ urlContains, method, status }: TrafficFilter): TrafficEntry[] {
        return [...this.entries.values()].filter(entry =>
            (urlContains === undefined || entry.url.includes(urlContains))
            && (method === undefined || entry.method === method.toUpperCase())
            && (status === undefined || entry.status === status)
        );
    }

    clear(): void {
        this.entries.clear();
    }

    private createEntry({ request, timestamp }: NetworkEventParams): TrafficEntry {
        return {
            requestId: request.request,
            method: request.method,
            url: request.url,
            timestamp,
            requestHeaders: toHeaderRecord(request.headers)
        };
    }
}

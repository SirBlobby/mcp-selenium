export interface HeaderValue {
    type: 'string' | 'base64';
    value: string;
}

export interface Header {
    name: string;
    value: HeaderValue;
}

export interface RequestData {
    request: string;
    url: string;
    method: string;
    headers: Header[];
}

export interface ResponseData {
    status: number;
    statusText: string;
    mimeType: string;
    fromCache: boolean;
    headers: Header[];
}

export interface NetworkEventParams {
    request: RequestData;
    redirectCount: number;
    timestamp: number;
    isBlocked: boolean;
    response?: ResponseData;
    errorText?: string;
}

export const toHeader = ([name, value]: [string, string]): Header => ({
    name,
    value: { type: 'string', value }
});

export const toHeaderRecord = (headers: Header[]): Record<string, string> =>
    Object.fromEntries(headers.map(header => [header.name, header.value.value]));

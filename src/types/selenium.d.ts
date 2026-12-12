declare module 'selenium-webdriver/lib/bidi_connection.js' {
    export interface BidiReply {
        type?: string;
        result?: any;
        error?: string;
        message?: string;
    }

    export interface BidiConnection {
        send(command: { method: string; params: object }): Promise<BidiReply>;
        waitForConnection(): Promise<void>;
        socket: {
            on(event: 'message', listener: (data: { toString(): string }) => void): void;
        };
    }

    export function getBidiConnection(driver: object): Promise<BidiConnection>;
    export function closeBidiConnection(driver: object): Promise<void>;
}

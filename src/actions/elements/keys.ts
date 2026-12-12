import { Key } from 'selenium-webdriver';

const normalizeKeyName = (name: string): string => name.replace(/[\s_-]/g, '').toUpperCase();

const namedKeys = new Map<string, string>(
    Object.entries(Key)
        .filter((entry): entry is [string, string] => typeof entry[1] === 'string')
        .map(([name, code]) => [normalizeKeyName(name), code])
);

const keyAliases: Record<string, string> = {
    CTRL: 'CONTROL',
    ESC: 'ESCAPE',
    CMD: 'COMMAND',
    DEL: 'DELETE',
    OPTION: 'ALT',
    WINDOWS: 'META'
};

export const toKeyCode = (key: string): string => {
    if ([...key].length === 1) {
        return key;
    }
    const normalized = normalizeKeyName(key);
    const keyCode = namedKeys.get(keyAliases[normalized] ?? normalized);
    if (!keyCode) {
        throw new Error(`Unknown key: ${key}`);
    }
    return keyCode;
};

export const toXPathLiteral = (text: string): string => {
    if (!text.includes("'")) {
        return `'${text}'`;
    }
    if (!text.includes('"')) {
        return `"${text}"`;
    }
    const parts = text.split("'").map(part => `'${part}'`);
    return `concat(${parts.join(`, "'", `)})`;
};

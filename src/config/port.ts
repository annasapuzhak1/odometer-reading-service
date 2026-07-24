const DEFAULT_PORT = 3000;
const DEFAULT_HOST = "0.0.0.0";

export function getPort(): number {
    const raw = process.env.PORT;

    if (!raw) {
        return DEFAULT_PORT;
    }

    const port = Number(raw);

    if (!Number.isInteger(port) || port <= 0 || port > 65535) {
        throw new Error(`Invalid PORT value: "${raw}". Must be an integer between 1 and 65535.`);
    }

    return port;
}

export function getHost(): string {
    return process.env.HOST ?? DEFAULT_HOST;
}
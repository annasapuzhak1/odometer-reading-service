const DEFAULT_BODY_LIMIT_BYTES = 1 * 1024 * 1024; // 1 MB

export function getBodyLimitBytes(): number {
    const raw = process.env.BODY_LIMIT_BYTES;

    if (!raw) {
        return DEFAULT_BODY_LIMIT_BYTES;
    }

    const parsed = Number(raw);

    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new Error(
            `Invalid BODY_LIMIT_BYTES value: "${raw}". Must be a positive integer.`
        );
    }

    return parsed;
}
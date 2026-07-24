const DEFAULT_MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function getMaxImageSizeBytes(): number {
    const raw = process.env.IMAGE_MAX_SIZE_BYTES;

    if (!raw) {
        return DEFAULT_MAX_IMAGE_SIZE_BYTES;
    }

    const parsed = Number(raw);

    if (!Number.isInteger(parsed) || parsed <= 0) {
        throw new Error(
            `Invalid IMAGE_MAX_SIZE_BYTES value: "${raw}". Must be a positive integer.`
        );
    }

    return parsed;
}

export function getMaxImageSizeMB(): number {
    const bytes = getMaxImageSizeBytes();

    return Math.round(bytes / (1024 * 1024));
}

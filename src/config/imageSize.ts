export const DEFAULT_MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

export function getMaxImageSizeBytes(): number {
    const raw = process.env.IMAGE_MAX__SIZE_BYTES;
    if (!raw) return DEFAULT_MAX_IMAGE_SIZE;

    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return DEFAULT_MAX_IMAGE_SIZE;
    }

    // Cap at 20 MB to avoid unreasonable values
    const cap = 20 * 1024 * 1024;

    return Math.min(Math.floor(parsed), cap);
}

export function getMaxImageSizeMB(): number {
    const bytes = getMaxImageSizeBytes();
    return Math.round(bytes / (1024 * 1024));
}

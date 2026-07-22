import type { OcrResult } from "../types/ocr.js";

export interface OdometerReading {
    reading: number | null;
    unit: "miles" | "kilometers" | null;
    confidence: "high" | "medium" | "low";
}

export function parseOdometerReading(
    ocrResult: OcrResult,
): OdometerReading {
    const text = ocrResult.text.toLowerCase();

    const unit =
        text.includes("km") || text.includes("kilometer")
            ? "kilometers"
            : text.includes("mi") || text.includes("mile")
                ? "miles"
                : null;

    const matches = text.match(/\d{4,8}/g);

    if (!matches?.length) {
        return {
            reading: null,
            unit,
            confidence: "low",
        };
    }

    const reading = Number(
        matches.reduce((longest, current) =>
            current.length > longest.length ? current : longest,
        ),
    );

    const confidence =
        ocrResult.confidence >= 85
            ? "high"
            : ocrResult.confidence >= 60
                ? "medium"
                : "low";

    return {
        reading,
        unit,
        confidence,
    };
}
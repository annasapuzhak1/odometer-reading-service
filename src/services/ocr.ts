import { createWorker, type Worker } from "tesseract.js";
import type { OcrResult } from "../types/ocr.js";

let worker: Worker | undefined;

export async function initialiseOcr(): Promise<void> {
    worker = await createWorker("eng");
}

export async function recognizeText(
    imageBuffer: Buffer,
): Promise<OcrResult> {
    if (!worker) {
        throw new Error("OCR worker has not been initialised");
    }

    const result = await worker.recognize(imageBuffer);
    console.log("Full OCR result:", JSON.stringify(result.data, null, 2));
    return {
        text: result.data.text.trim(),
        confidence: result.data.confidence,
    };
}

export async function terminateOcr(): Promise<void> {
    await worker?.terminate();
}
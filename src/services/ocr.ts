import sharp from "sharp";
import { createWorker, PSM, type Worker } from "tesseract.js";
import { writeFile } from "node:fs/promises";
import type { OcrResult } from "../types/ocr.js";

let worker: Worker | undefined;

export async function initialiseOcr(): Promise<void> {
    worker = await createWorker("eng");

    await worker.setParameters({
        // tessedit_char_whitelist: "0123456789",
        // tessedit_pageseg_mode: PSM.SINGLE_BLOCK,
    });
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

// export async function recogniseVariants(
//     variants: Buffer[],
// ): Promise<OcrResult[]> {
//     const worker = await createWorker("eng");

//     try {
//         await worker.setParameters({
//             tessedit_pageseg_mode: PSM.SINGLE_WORD,
//             tessedit_char_whitelist: "0123456789",
//         });

//         const results: OcrResult[] = [];

//         for (const [index, variant] of variants.entries()) {
//             await writeFile(`/tmp/variant-${index}.png`, variant);
//         }

//         for (const variant of variants) {
//             console.log("Is Buffer:", Buffer.isBuffer(variant));

//             const metadata = await sharp(variant).metadata();

//             console.log("Variant dimensions:", {
//                 width: metadata.width,
//                 height: metadata.height,
//                 size: variant.length,
//             });

//             const result = await worker.recognize(variant);

//             results.push({
//                 text: result.data.text.trim(),
//                 confidence: result.data.confidence,
//             });
//         }

//         return results;
//     } finally {
//         await worker.terminate();
//     }
// }
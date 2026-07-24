import { createWorker, type Worker } from "tesseract.js";
import type { OcrResult } from "../types/ocr.js";
import vision from '@google-cloud/vision';
const visionClient = new vision.ImageAnnotatorClient();

let worker: Worker | undefined;

export async function initialiseOcr(): Promise<void> {
    worker = await createWorker("eng");
}

export async function recognizeText(
    imageBuffer: Buffer,
): Promise<OcrResult[]> {
    const [result] = await visionClient.documentTextDetection({
        image: {
            content: imageBuffer,
        },
    });

    const words =
        result.fullTextAnnotation?.pages.flatMap((page) =>
            page.blocks.flatMap((block) =>
                block.paragraphs.flatMap((paragraph) =>
                    paragraph.words.map((word) => ({
                        text: word.symbols
                            .map((symbol) => symbol.text ?? "")
                            .join(""),
                        confidence: word.confidence ?? 0,
                    })),
                ),
            ),
        ) ?? [];

    console.log('words', words)
    console.log('mergeAdjacentNumbers', mergeAdjacentNumbers(words))

    const paragraphs =
        result.fullTextAnnotation?.pages.flatMap((page) =>
            page.blocks.flatMap((block) =>
                block.paragraphs.map((paragraph) =>
                    paragraph.words.map((word) => ({
                        text: word.symbols
                            .map((symbol) => symbol.text ?? "")
                            .join(""),
                        confidence: word.confidence ?? 0,
                    })),
                ),
            ),
        ) ?? [];

    console.log("Paragraphs:", paragraphs);
    console.log("findReadingNearOdo:", findReadingNearOdo(paragraphs));


    return words;
}

type OdometerCandidate = {
    reading: number;
    confidence: number;
};

export function findReadingNearOdo(
    paragraphs: OcrWord[][],
): OdometerCandidate | null {
    const odoParagraphIndex = paragraphs.findIndex((paragraph) =>
        paragraph.some(
            (word) => word.text.toUpperCase() === "ODO",
        ),
    );

    if (odoParagraphIndex === -1) {
        return null;
    }

    // Include the ODO paragraph and the next three paragraphs.
    const nearbyParagraphs = paragraphs.slice(
        odoParagraphIndex,
        odoParagraphIndex + 4,
    );

    for (const paragraph of nearbyParagraphs) {
        const wordsAfterOdo = paragraph.some(
            (word) => word.text.toUpperCase() === "ODO",
        )
            ? paragraph.slice(
                paragraph.findIndex(
                    (word) => word.text.toUpperCase() === "ODO",
                ) + 1,
            )
            : paragraph;

        if (wordsAfterOdo.length === 0) {
            continue;
        }

        const allWordsAreNumbers = wordsAfterOdo.every((word) =>
            /^\d+$/.test(word.text),
        );

        if (!allWordsAreNumbers) {
            continue;
        }

        const combinedText = wordsAfterOdo
            .map((word) => word.text)
            .join("");

        if (!/^\d{4,7}$/.test(combinedText)) {
            continue;
        }

        return {
            reading: Number(combinedText),
            confidence: Math.min(
                ...wordsAfterOdo.map((word) => word.confidence),
            ),
        };
    }

    return null;
}

export function mergeAdjacentNumbers(words: OcrResult[]): OcrResult[] {
    const mergedWords: OcrResult[] = [];

    for (const word of words) {
        const previous = mergedWords.at(-1);

        const currentIsInteger = /^\d+$/.test(word.text);
        const previousIsInteger =
            previous !== undefined && /^\d+$/.test(previous.text);

        if (currentIsInteger && previousIsInteger && previous) {
            const totalDigits = previous.text.length + word.text.length;

            previous.confidence =
                (previous.confidence * previous.text.length +
                    word.confidence * word.text.length) /
                totalDigits;

            previous.text += word.text;
        } else {
            mergedWords.push({ ...word });
        }
    }

    return mergedWords;
}

// export async function recognizeText(
//     imageBuffer: Buffer,
// ): Promise<OcrResult> {
//     if (!worker) {
//         throw new Error("OCR worker has not been initialised");
//     }

//     const result = await worker.recognize(imageBuffer);
//     console.log("Full OCR result:", JSON.stringify(result.data, null, 2));
//     return {
//         text: result.data.text.trim(),
//         confidence: result.data.confidence,
//     };
// }

export async function terminateOcr(): Promise<void> {
    await worker?.terminate();
}
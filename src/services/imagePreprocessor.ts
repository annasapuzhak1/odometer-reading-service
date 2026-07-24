import sharp from "sharp";

const OCR_TARGET_WIDTH = 1600;

// Tried several preprocessing approaches, but none consistently improved OCR results.
// TODO: Evaluate other preprocessing approaches; those tested did not consistently improve OCR results.
export async function preprocessImage(
    imageBuffer: Buffer,
): Promise<Buffer> {
    return sharp(imageBuffer)
        .autoOrient()
        .resize({ width: 1200 })
        .grayscale()
        .normalise()
        .linear(1.5, -30)
        .sharpen({ sigma: 1.5 })
        .png()
        .toBuffer();
}
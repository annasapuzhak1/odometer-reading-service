import sharp from "sharp";
//import { writeFile } from "node:fs/promises";

const OCR_TARGET_WIDTH = 1600;

export async function preprocessImage(
    imageBuffer: Buffer,
): Promise<Buffer> {
    return sharp(imageBuffer)
        .autoOrient()
        //.resize({ width: OCR_TARGET_WIDTH, withoutEnlargement: true })
        //.grayscale()
        //.normalise()
        .toBuffer();
}

// export async function preprocessImageVariants(
//     imageBuffer: Buffer,
// ): Promise<Buffer[]> {
//     // const base = sharp(imageBuffer)
//     //     .autoOrient()
//     //     .extract(crop)
//     //     .resize({
//     //         width: 2000,
//     //     });

//     // const cropped = await sharp(imageBuffer)
//     //     .autoOrient()
//     //     .extract({
//     //         left: 900,
//     //         top: 1200,
//     //         width: 1000,
//     //         height: 400,
//     //     })
//     //     .toBuffer();

//     // const colour = await base
//     //     .clone()
//     //     .png()
//     //     .toBuffer();

//     // const grayscale = await base
//     //     .clone()
//     //     .grayscale()
//     //     .normalise()
//     //     .sharpen()
//     //     .png()
//     //     .toBuffer();

//     // const inverted = await base
//     //     .clone()
//     //     .grayscale()
//     //     .normalise()
//     //     .negate()
//     //     .sharpen()
//     //     .png()
//     //     .toBuffer();

//     // const threshold = await base
//     //     .clone()
//     //     .grayscale()
//     //     .normalise()
//     //     .threshold(150)
//     //     .png()
//     //     .toBuffer();

//     const test = await sharp(imageBuffer)
//         .autoOrient()
//         .extract({
//             left: 100,
//             top: 500,
//             width: 880,
//             height: 700,
//         })
//         .png()
//         .toBuffer();

//     await writeFile("/tmp/debug-test.png", test);

//     const { info } = await sharp(imageBuffer)
//         .autoOrient()
//         .png()
//         .toBuffer({ resolveWithObject: true });

//     console.log({
//         width: info.width,
//         height: info.height,
//     });


//     return [test] //[colour, grayscale, inverted, threshold, cropped];
// }

// export async function createDigitVariants(
//     imageBuffer: Buffer,
// ): Promise<Buffer[]> {
//     const { data: oriented, info } = await sharp(imageBuffer)
//         .autoOrient()
//         .png()
//         .toBuffer({ resolveWithObject: true });

//     const crop = {
//         left: Math.round(info.width * 0.30),
//         top: Math.round(info.height * 0.62),
//         width: Math.round(info.width * 0.42),
//         height: Math.round(info.height * 0.16),
//     };

//     const base = sharp(oriented)
//         .extract(crop)
//         .resize({ width: 1600 })
//         .grayscale();

//     const mildContrast = await base
//         .clone()
//         .linear(1.5, -40)
//         .extend({
//             top: 50,
//             bottom: 50,
//             left: 50,
//             right: 50,
//             background: "white",
//         })
//         .png()
//         .toBuffer();

//     const normalised = await base
//         .clone()
//         .normalise()
//         .extend({
//             top: 50,
//             bottom: 50,
//             left: 50,
//             right: 50,
//             background: "white",
//         })
//         .png()
//         .toBuffer();

//     const thresholded = await base
//         .clone()
//         .threshold(140)
//         .extend({
//             top: 50,
//             bottom: 50,
//             left: 50,
//             right: 50,
//             background: "white",
//         })
//         .png()
//         .toBuffer();

//     return [mildContrast, normalised, thresholded];
// }
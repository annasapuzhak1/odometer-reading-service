import type { FastifyInstance } from "fastify";
import sharp, { type Metadata } from "sharp";
import { preprocessImage, /*createDigitVariants, preprocessImageVariants*/ } from "../services/imagePreprocessor.js";
import { /*recogniseVariants, */ recognizeText } from "../services/ocr.js";
import { parseOdometerReading } from "../services/odometerParser.js";

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
];

const ALLOWED_IMAGE_FORMATS = [
    "jpeg",
    "png",
];

export async function odometerRoutes(app: FastifyInstance) {
    app.post("/odometer/reading", async (request, reply) => {
        const image = await request.file();

        if (!image || image.fieldname !== "image") {
            return reply.status(400).send({
                error: "MISSING_IMAGE",
                message: "An image is required",
            });
        }

        if (!ALLOWED_IMAGE_TYPES.includes(image.mimetype)) {
            return reply.status(415).send({
                error: "UNSUPPORTED_IMAGE_TYPE",
                message: "Only JPEG and PNG images are supported.",
            });
        }

        const imageBuffer = await image.toBuffer();
        let metadata: Metadata;

        try {
            metadata = await sharp(imageBuffer).metadata();
        } catch {
            return reply.status(400).send({
                error: "INVALID_IMAGE",
                message: "The uploaded file is not a valid image.",
            });
        }

        if (
            !metadata.format ||
            !ALLOWED_IMAGE_FORMATS.includes(metadata.format)
        ) {
            return reply.status(415).send({
                error: "UNSUPPORTED_IMAGE_TYPE",
                message: "Only JPEG and PNG images are supported.",
            });
        }

        const preprocessedImage = await preprocessImage(imageBuffer);

        const ocrResult = await recognizeText(preprocessedImage);

        const parsedResult = parseOdometerReading(ocrResult);

        if (parsedResult.reading === null || parsedResult.unit === null || parsedResult.confidence === "low") {
            return reply.status(422).send({
                error: "UNREADABLE_IMAGE",
                message: "Could not extract a mileage reading from the provided image.",
            });
        }

        // const variants = await createDigitVariants(imageBuffer);

        // const ocrResults = await recogniseVariants(variants)

        console.log('ocrResult', ocrResult)

        //const reading = parseOdometerReading(ocrResult.text);

        return parsedResult;
    });
}
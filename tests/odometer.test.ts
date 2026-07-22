import { afterEach, describe, expect, it, vi } from "vitest";
import sharp from "sharp";

import * as ocr from "../src/services/ocr.js";
import { buildApp } from "../src/app.js";

type MultipartFile = {
    fieldName: string;
    filename: string;
    contentType: string;
    content: Buffer;
};

function createMultipartBody(file?: MultipartFile) {
    const boundary = "----VitestBoundary";
    if (!file) {
        return {
            payload: Buffer.from(`--${boundary}--\r\n`),
            headers: {
                "content-type":
                    `multipart/form-data; boundary=${boundary}`,
            },
        };
    }


    const prefix = Buffer.from(
        [
            `--${boundary}`,
            `Content-Disposition: form-data; name="${file.fieldName}"; filename="${file.filename}"`,
            `Content-Type: ${file.contentType}`,
            "",
            "",
        ].join("\r\n"),
    );

    const suffix = Buffer.from(
        `\r\n--${boundary}--\r\n`,
    );

    return {
        payload: Buffer.concat([
            prefix,
            file.content,
            suffix,
        ]),
        headers: {
            "content-type":
                `multipart/form-data; boundary=${boundary}`,
        },
    };
}

describe("POST /odometer/reading", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("returns a reading when OCR succeeds", async () => {
        const recognizeTextSpy = vi
            .spyOn(ocr, "recognizeText")
            .mockResolvedValue({
                text: "ODO 161967 miles",
                confidence: 94,
            });

        const imageBuffer = await sharp({
            create: {
                width: 100,
                height: 100,
                channels: 3,
                background: "white",
            },
        })
            .png()
            .toBuffer();

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "odometer.png",
            contentType: "image/png",
            content: imageBuffer,
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(200);

        expect(response.json()).toEqual({
            reading: 161967,
            unit: "miles",
            confidence: "high",
        });

        expect(recognizeTextSpy).toHaveBeenCalledOnce();

        expect(recognizeTextSpy).toHaveBeenCalledWith(
            expect.any(Buffer),
        );

        await app.close();
    });

    it("returns 400 when the image is missing", async () => {
        const recognizeTextSpy = vi.spyOn(
            ocr,
            "recognizeText",
        );

        const app = buildApp();

        const multipart = createMultipartBody();

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(400);

        expect(response.json()).toEqual({
            error: "MISSING_IMAGE",
            message: "An image is required",
        });

        expect(ocr.recognizeText).not.toHaveBeenCalled();

        await app.close();
    });

    it("returns 400 for multipart data without an image", async () => {
        const recognizeTextSpy = vi.spyOn(
            ocr,
            "recognizeText",
        );

        const app = buildApp();

        const boundary = "----VitestBoundary";

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: {
                "content-type": `multipart/form-data; boundary=${boundary}`,
            },
            payload: Buffer.from(`--${boundary}--\r\n`),
        });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            error: "MISSING_IMAGE",
            message: "An image is required",
        });

        expect(ocr.recognizeText).not.toHaveBeenCalled();

        await app.close();
    });

    it("returns 415 for an unsupported file type", async () => {
        const recognizeTextSpy = vi.spyOn(
            ocr,
            "recognizeText",
        );

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "document.pdf",
            contentType: "application/pdf",
            content: Buffer.from("%PDF-1.4"),
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(415);
        expect(response.json()).toEqual({
            error: "UNSUPPORTED_IMAGE_TYPE",
            message: "Only JPEG and PNG images are supported.",
        });

        expect(ocr.recognizeText).not.toHaveBeenCalled();

        await app.close();
    });

    it("returns 400 when the uploaded image is corrupted", async () => {
        const recognizeTextSpy = vi.spyOn(
            ocr,
            "recognizeText",
        );

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "broken.png",
            contentType: "image/png",
            content: Buffer.from("this is not a real PNG"),
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(400);
        expect(response.json()).toEqual({
            error: "INVALID_IMAGE",
            message: "The uploaded file is not a valid image.",
        });

        expect(ocr.recognizeText).not.toHaveBeenCalled();

        await app.close();
    });

    it("returns 422 when OCR cannot read the image", async () => {
        const recognizeTextSpy = vi
            .spyOn(ocr, "recognizeText")
            .mockResolvedValue({
                text: "",
                confidence: 0,
            });

        const imageBuffer = await sharp({
            create: {
                width: 100,
                height: 100,
                channels: 3,
                background: "white",
            },
        })
            .png()
            .toBuffer();

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "odometer.png",
            contentType: "image/png",
            content: imageBuffer,
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(422);
        expect(response.json()).toEqual({
            error: "UNREADABLE_IMAGE",
            message:
                "Could not extract a mileage reading from the provided image.",
        });

        await app.close();
    });

    it("returns 422 when OCR text contains no mileage", async () => {
        const recognizeTextSpy = vi
            .spyOn(ocr, "recognizeText")
            .mockResolvedValue({
                text: "TRIP A --:--",
                confidence: 76,
            });

        const imageBuffer = await sharp({
            create: {
                width: 100,
                height: 100,
                channels: 3,
                background: "white",
            },
        })
            .png()
            .toBuffer();

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "odometer.png",
            contentType: "image/png",
            content: imageBuffer,
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(422);
        expect(response.json()).toEqual({
            error: "UNREADABLE_IMAGE",
            message:
                "Could not extract a mileage reading from the provided image.",
        });

        await app.close();
    });

    it("returns 500 when the OCR provider unexpectedly fails", async () => {
        const recognizeTextSpy = vi
            .spyOn(ocr, "recognizeText")
            .mockRejectedValue(
                new Error("OCR worker crashed"),
            );

        const imageBuffer = await sharp({
            create: {
                width: 100,
                height: 100,
                channels: 3,
                background: "white",
            },
        })
            .png()
            .toBuffer();

        const app = buildApp();

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "odometer.png",
            contentType: "image/png",
            content: imageBuffer,
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(500);
        expect(response.json()).toEqual({
            error: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred",
        });

        await app.close();
    });

    it("returns 413 when the image exceeds the size limit", async () => {
        const app = buildApp();

        const oversizedImage = Buffer.alloc(
            5 * 1024 * 1024 + 1,
            1,
        );

        const multipart = createMultipartBody({
            fieldName: "image",
            filename: "large.png",
            contentType: "image/png",
            content: oversizedImage,
        });

        const response = await app.inject({
            method: "POST",
            url: "/odometer/reading",
            headers: multipart.headers,
            payload: multipart.payload,
        });

        expect(response.statusCode).toBe(413);
        expect(response.json()).toEqual({
            error: "FILE_TOO_LARGE",
            message: "The image must not exceed 5 MB",
        });

        await app.close();
    });
});
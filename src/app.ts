import Fastify, { type FastifyInstance } from "fastify";
import multipart from "@fastify/multipart";

import { healthRoutes } from "./routes/health.js";
import { odometerRoutes } from "./routes/odometer.js";
import { initialiseOcr, terminateOcr } from "./services/ocr.js";
import { createErrorHandler } from "./middleware/errorHandler.js";
import {
    getMaxImageSizeBytes,
    getMaxImageSizeMB,
} from "./config/imageSize.js";
import { getBodyLimitBytes } from "./config/bodyLimit.js";

export function buildApp(): FastifyInstance {
    const app = Fastify({
        logger: {
            level: process.env.LOG_LEVEL ?? "info",
        },
        bodyLimit: getBodyLimitBytes(),
    });

    app.register(multipart, {
        limits: {
            files: 1,
            fileSize: getMaxImageSizeBytes(),
            fields: 5,
            fieldSize: 1024,
        },
    });

    app.addHook("onReady", async () => {
        await initialiseOcr();
    });

    app.addHook("onClose", async () => {
        await terminateOcr();
    });

    app.setErrorHandler(createErrorHandler(getMaxImageSizeMB()));

    app.register(healthRoutes);
    app.register(odometerRoutes);

    return app;
}
import Fastify, { type FastifyError } from "fastify";
import multipart from "@fastify/multipart";

import { healthRoutes } from "./routes/health.js";
import { odometerRoutes } from "./routes/odometer.js";
import { initialiseOcr, terminateOcr } from "./services/ocr.js";
import { createErrorHandler } from "./middleware/errorHandler.js";
import {
    getMaxImageSizeBytes,
    getMaxImageSizeMB,
} from "./config/imageSize.js";

export function buildApp() {
    const app = Fastify({
        logger: true,
    });

    app.register(multipart, {
        limits: {
            files: 1,
            fileSize: getMaxImageSizeBytes(),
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
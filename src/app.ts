import Fastify, { type FastifyError } from "fastify";
import multipart from "@fastify/multipart";

import { healthRoutes } from "./routes/health.js";
import { odometerRoutes } from "./routes/odometer.js";
import { initialiseOcr, terminateOcr } from "./services/ocr.js";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // Maximum upload size: 5 MB

export function buildApp() {
    const app = Fastify({
        logger: true,
    });

    app.register(multipart, {
        limits: {
            files: 1,
            fileSize: MAX_IMAGE_SIZE,
        },
    });

    app.addHook("onReady", async () => {
        await initialiseOcr();
    });

    app.addHook("onClose", async () => {
        await terminateOcr();
    });

    app.setErrorHandler(
        (
            error: FastifyError,
            request,
            reply,
        ) => {
            request.log.error(
                { err: error },
                "Request processing failed",
            );

            if (error.code === "FST_REQ_FILE_TOO_LARGE") {
                return reply.status(413).send({
                    error: "FILE_TOO_LARGE",
                    message: "The image must not exceed 5 MB",
                });
            }

            if (
                error.statusCode &&
                error.statusCode < 500
            ) {
                return reply.status(error.statusCode).send({
                    error: error.code ?? "INVALID_REQUEST",
                    message: error.message,
                });
            }

            return reply.status(500).send({
                error: "INTERNAL_SERVER_ERROR",
                message: "An unexpected error occurred",
            });
        },
    );

    app.register(healthRoutes);
    app.register(odometerRoutes);

    return app;
}
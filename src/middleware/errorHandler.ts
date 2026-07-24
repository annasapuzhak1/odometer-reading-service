import { type FastifyError, type FastifyRequest, type FastifyReply } from "fastify";

export function createErrorHandler(maxImageSizeMB: number) {
    return (
        error: FastifyError,
        request: FastifyRequest,
        reply: FastifyReply,
    ) => {
        request.log.error({ err: error }, "Request processing failed");

        // File-too-large from @fastify/multipart
        if ((error as any).code === "FST_REQ_FILE_TOO_LARGE") {
            return reply.status(413).send({
                error: "FILE_TOO_LARGE",
                message: `The image must not exceed ${maxImageSizeMB} MB`,
            });
        }

        if (error.statusCode && error.statusCode < 500) {
            return reply.status(error.statusCode).send({
                error: (error as any).code ?? "INVALID_REQUEST",
                message: error.message,
            });
        }

        return reply.status(500).send({
            error: "INTERNAL_SERVER_ERROR",
            message: "An unexpected error occurred",
        });
    };
}

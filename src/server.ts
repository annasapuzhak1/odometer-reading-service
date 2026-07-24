import { buildApp } from "./app.js";
import { getHost, getPort } from "./config/port.js";

const app = buildApp();

async function start() {
    try {
        await app.listen({ host: getHost(), port: getPort() });
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}

async function shutdown(signal: string) {
    app.log.info(`Received ${signal}, shutting down gracefully...`);
    try {
        await app.close();
        process.exit(0);
    } catch (err) {
        app.log.error(err, "Error during shutdown");
        process.exit(1);
    }
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
    app.log.error(reason, "Unhandled promise rejection");
    process.exit(1);
});

process.on("uncaughtException", (err) => {
    app.log.error(err, "Uncaught exception");
    process.exit(1);
});

start();
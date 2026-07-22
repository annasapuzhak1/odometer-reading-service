import { buildApp } from "./app.js";

const app = buildApp();

async function start() {
    try {
        await app.listen({
            host: "0.0.0.0",
            port: 3000,
        });

        console.log("Server started");
    } catch (err) {
        app.log.error(err);
        process.exit(1);
    }
}

start();
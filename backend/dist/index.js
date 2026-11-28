"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const app_1 = require("./app");
const pool = new pg_1.Pool({ connectionString: process.env.DATABASE_URL });
const app = (0, app_1.createApp)(pool, Number(process.env.FRONTEND_PORT));
const backendPort = Number(process.env.BACKEND_PORT);
async function start() {
    await (0, app_1.initDb)(pool);
    console.log("Database initialized");
    app.listen(backendPort, "0.0.0.0", () => {
        console.log(`Backend listening on port ${backendPort}`);
    });
}
start().catch((err) => {
    console.error("Startup failed:", err);
    process.exit(1);
});

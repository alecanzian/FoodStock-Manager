import { Pool } from "pg";
import { createApp, initDb } from "./app";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createApp(pool, Number(process.env.FRONTEND_PORT));
const backendPort = Number(process.env.BACKEND_PORT);

async function start() {
  await initDb(pool);
  console.log("Database initialized");
  app.listen(backendPort, "0.0.0.0", () => {
    console.log(`Backend listening on port ${backendPort}`);
  });
}

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
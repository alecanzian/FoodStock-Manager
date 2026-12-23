import { Pool } from "pg";
import { createApp, initDb } from "./app";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const app = createApp(pool, String(process.env.FRONTEND_URL));
const backendPort = Number(process.env.PORT);
async function start() {
  await initDb(pool);
  console.log("Database initialized");
  app.listen(backendPort, "::", () => {
    console.log(`Backend listening on port ${backendPort}`);
    console.log(`Frontend using ${String(process.env.FRONTEND_URL)}`)
  });
}

start().catch((err) => {
  console.error("Startup failed:", err);
  process.exit(1);
});
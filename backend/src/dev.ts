import { createApp } from "./create-app";

if (!process.env.VERCEL) {
  const port = Number(process.env.BACKEND_PORT ?? 3000);
  createApp(process.env.FRONTEND_URL ?? "http://localhost:5173").listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });
}
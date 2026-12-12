import { createApp } from "./app";


if (!process.env.VERCEL) {
  const port = Number(process.env.BACKEND_PORT);
  createApp(process.env.FRONTEND_URL ?? "http://localhost:3001").listen(port, () => {
    console.log(`Backend listening on port ${port}`);
  });
}
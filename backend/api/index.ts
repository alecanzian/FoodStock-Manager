import { createApp } from "../src/server";

export default createApp(process.env.FRONTEND_URL ?? "");
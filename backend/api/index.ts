import { createApp } from "../src/app";

export default createApp(process.env.FRONTEND_URL ?? "");
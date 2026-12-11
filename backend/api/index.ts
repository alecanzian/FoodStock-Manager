import { createApp } from "../src/create-app";

export default createApp(process.env.FRONTEND_URL ?? "");
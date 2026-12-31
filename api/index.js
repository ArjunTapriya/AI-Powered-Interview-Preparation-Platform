import { createApp } from "../backend/dist/app.js";

// Reuse the app and Prisma pool across warm requests. No listener or startup migrations.
export default createApp();

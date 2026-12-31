import express from "express";
import cookieParser from "cookie-parser";
import swaggerUi from "swagger-ui-express";
import { env } from "./config/env";
import { swaggerSpec } from "./config/swagger";
import {
  corsMiddleware,
  helmetMiddleware,
  rateLimiter,
  requestLogger,
} from "./middleware/security";
import {
  notFoundHandler,
  errorHandler,
  jsonSyntaxErrorHandler,
} from "./middleware/errorHandler";
import { requestContext } from "./utils/requestContext";
import { createApiRouter } from "./routes/index";
import { healthRouter } from "./routes/health.routes";

export function createApp() {
  if (env.JWT_SECRET.length < 32) throw new Error("Set JWT_SECRET to a strong random secret of at least 32 characters.");
  if (env.NODE_ENV === "production" && env.corsOrigins.some(origin => !origin.startsWith("https://") || new URL(origin).origin !== origin)) {
    throw new Error("Set CORS_ORIGINS to the exact HTTPS frontend origin(s).");
  }
  if (process.env.VERCEL && (!env.DATABASE_URL || env.API_PREFIX !== "/api" || env.NODE_ENV !== "production")) {
    throw new Error("Vercel requires DATABASE_URL, NODE_ENV=production and API_PREFIX=/api.");
  }
  const app = express();

  app.set("trust proxy", process.env.TRUST_PROXY_HOPS ? Number(process.env.TRUST_PROXY_HOPS) : process.env.VERCEL ? 1 : false);
  app.disable("x-powered-by");

  app.use(requestContext);
  app.use(helmetMiddleware);
  app.use(corsMiddleware);
  app.use(rateLimiter);
  app.use(cookieParser());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(requestLogger);

  app.use(healthRouter);

  if (env.swaggerEnabled) {
    app.use(`${env.API_PREFIX}/docs`, swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  }

  app.use(env.API_PREFIX, (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  }, createApiRouter());

  app.use(notFoundHandler);
  app.use(jsonSyntaxErrorHandler);
  app.use(errorHandler);

  return app;
}

import cookieParser from "cookie-parser";
import express from "express";
import { existsSync } from "node:fs";
import path from "node:path";
import type { Config } from "./config.js";
import { HttpError, errorHandler } from "./lib/errors.js";
import { authRouter } from "./routes/auth.js";
import { jobsRouter } from "./routes/jobs.js";

// The app is built here and started in index.ts, so tests can import it
// without opening a real port or connecting to the real database.
export function createApp(
  config: Config,
  options: { clientDist?: string } = {},
) {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/auth", authRouter(config));
  app.use("/api/jobs", jobsRouter(config));
  app.use("/api", () => {
    throw new HttpError("NOT_FOUND", "No such API route.");
  });

  // In production the same server also serves the built React app,
  // so client and API share one origin and the cookie just works.
  const dist = options.clientDist;
  if (dist && existsSync(dist)) {
    app.use(express.static(dist));
    app.get("/{*splat}", (_req, res) =>
      res.sendFile(path.join(dist, "index.html")),
    );
  }

  app.use(errorHandler);
  return app;
}

import express from "express";

// The app is built here and started in index.ts, so tests can import it
// without opening a real port.
export function createApp() {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  return app;
}

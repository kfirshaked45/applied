import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";
import { explainMongoError } from "./lib/mongoErrors.js";

const config = (() => {
  try {
    return loadConfig();
  } catch (err) {
    console.error(`[startup] ${(err as Error).message}`);
    console.error(
      "[startup] On Render: Dashboard → applied → Environment. Locally: server/.env (see .env.example).",
    );
    process.exit(1);
  }
})();

const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

try {
  // Fail after 10s instead of the default 30s, so a bad deploy shows its error quickly.
  await mongoose.connect(config.MONGODB_URI, {
    serverSelectionTimeoutMS: 10_000,
  });
  console.log("connected to MongoDB");
} catch (err) {
  console.error(`[startup] ${explainMongoError(err)}`);
  console.error(`[startup] Original error: ${(err as Error).message}`);
  process.exit(1);
}

// Render sets PORT in production; 3001 is only the local default.
createApp(config, { clientDist }).listen(config.PORT, () => {
  console.log(`server listening on http://localhost:${config.PORT}`);
});

import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "./app.js";
import { loadConfig } from "./config.js";

const config = loadConfig();
const here = path.dirname(fileURLToPath(import.meta.url));
const clientDist = path.resolve(here, "../../client/dist");

await mongoose.connect(config.MONGODB_URI);
console.log("connected to MongoDB");

// Render sets PORT in production; 3001 is only the local default.
createApp(config, { clientDist }).listen(config.PORT, () => {
  console.log(`server listening on http://localhost:${config.PORT}`);
});

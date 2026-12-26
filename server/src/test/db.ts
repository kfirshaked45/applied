import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, afterEach, beforeAll } from "vitest";
import type { Config } from "../config.js";

export const testConfig: Config = {
  NODE_ENV: "test",
  PORT: 0,
  MONGODB_URI: "set-by-memory-server",
  JWT_SECRET: "test-secret-that-is-long-enough",
};

/** Starts a throwaway in-memory MongoDB for one test file and wipes it between tests. */
export function useTestDb() {
  let mongo: MongoMemoryServer;
  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await mongoose.connect(mongo.getUri());
  });
  afterEach(async () => {
    await mongoose.connection.db?.dropDatabase();
  });
  afterAll(async () => {
    await mongoose.disconnect();
    await mongo.stop();
  });
}

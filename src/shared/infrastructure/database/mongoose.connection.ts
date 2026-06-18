/**
 * MongoDB connection adapter shared by all bounded contexts.
 */
import mongoose from "mongoose";
import { config } from "../config/env.js";

export async function connectMongo(uri = config.mongo.uri): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  let lastError: unknown;
  for (let attempt = 1; attempt <= config.mongo.connectRetries; attempt += 1) {
    try {
      await mongoose.connect(uri);
      return;
    } catch (error) {
      lastError = error;
      if (attempt < config.mongo.connectRetries) await delay(config.mongo.connectRetryDelayMs);
    }
  }

  throw lastError;
}

export async function disconnectMongo(): Promise<void> {
  if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

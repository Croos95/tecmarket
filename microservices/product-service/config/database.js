import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./logger.js";

const MAX_CONNECTION_ATTEMPTS = 5;
const RETRY_DELAY_MS = 3000;

export async function connectDatabase() {
  if (!env.mongodbUri) {
    throw new Error("MONGODB_URI is not defined in .env file");
  }

  for (let attempt = 1; attempt <= MAX_CONNECTION_ATTEMPTS; attempt += 1) {
    try {
      logger.info("Product service connecting to MongoDB...");
      await mongoose.connect(env.mongodbUri);
      logger.info("Product service MongoDB connected successfully");
      return;
    } catch (error) {
      if (attempt === MAX_CONNECTION_ATTEMPTS) {
        throw error;
      }

      logger.warn({ attempt, maxAttempts: MAX_CONNECTION_ATTEMPTS, err: error }, "MongoDB connection failed. Retrying...");
      await wait(RETRY_DELAY_MS);
    }
  }
}

function wait(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

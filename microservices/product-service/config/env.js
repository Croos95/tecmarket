import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PRODUCT_SERVICE_PORT || 3002,
  mongodbUri: process.env.MONGODB_URI,
  logLevel: process.env.LOG_LEVEL || "info",
  jwtSecret: process.env.JWT_SECRET || "tecmarket-dev-secret",
};

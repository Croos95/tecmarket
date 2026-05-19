import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.USER_SERVICE_PORT || 3003,
  mongodbUri: process.env.MONGODB_URI,
  logLevel: process.env.LOG_LEVEL || "info",
  institutionalDomain: process.env.INSTITUTIONAL_DOMAIN || "@ittepic.edu.mx",
  jwtSecret: process.env.JWT_SECRET || "tecmarket-dev-secret",
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS || 86400),
};

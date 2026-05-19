import dotenv from "dotenv";

dotenv.config();

export const env = {
  port: process.env.PORT || 3000,
  graphqlPath: process.env.GRAPHQL_PATH || "/graphql",
  logLevel: process.env.LOG_LEVEL || "info",
  productServiceUrl: process.env.PRODUCT_SERVICE_URL || "http://localhost:3002",
  userServiceUrl: process.env.USER_SERVICE_URL || "http://localhost:3003",
  jwtSecret: process.env.JWT_SECRET || "tecmarket-dev-secret",
};

import express from "express";
import { cors } from "../middleware/cors.js";
import { errorHandler } from "../middleware/error-handler.js";
import { registerRoutes } from "../routes/index.js";

export function createApp() {
  const app = express();

  app.use(cors);
  app.use(express.json({ limit: "8mb" }));
  registerRoutes(app);
  app.use(errorHandler);

  return app;
}

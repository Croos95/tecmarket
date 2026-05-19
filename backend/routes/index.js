import { env } from "../config/env.js";
import { logger } from "../config/logger.js";
import { authRoutes } from "./auth-routes.js";
import { productRoutes } from "./product-routes.js";
import { reportRoutes } from "./report-routes.js";
import { uploadRoutes } from "./upload-routes.js";

export function registerRoutes(app) {
  app.get("/", (req, res) => {
    logger.info({ path: req.path }, "API Gateway root endpoint accessed");
    res.json({
      success: true,
      message: "TecMarket API Gateway",
      graphql: env.graphqlPath,
      rest: {
        health: "/health",
        login: "/login",
        register: "/register",
        upload: "/upload",
        reports: "/reports",
        products: "/products",
      },
      services: {
        products: env.productServiceUrl,
        users: env.userServiceUrl,
      },
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      success: true,
      status: "ok",
      service: "api-gateway",
    });
  });

  app.use("/", authRoutes);
  app.use("/upload", uploadRoutes);
  app.use("/reports", reportRoutes);
  app.use("/products", productRoutes);
}

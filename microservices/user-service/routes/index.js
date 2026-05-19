import { userRoutes } from "./user-routes.js";

export function registerRoutes(app) {
  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "TecMarket User Service",
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      success: true,
      status: "ok",
      service: "user-service",
    });
  });

  app.use("/", userRoutes);
}

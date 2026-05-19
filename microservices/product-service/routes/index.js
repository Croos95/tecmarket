import { productRoutes } from "./product-routes.js";

export function registerRoutes(app) {
  app.get("/", (req, res) => {
    res.json({
      success: true,
      message: "TecMarket Product Service",
    });
  });

  app.get("/health", (req, res) => {
    res.json({
      success: true,
      status: "ok",
      service: "product-service",
    });
  });

  app.use("/", productRoutes);
}

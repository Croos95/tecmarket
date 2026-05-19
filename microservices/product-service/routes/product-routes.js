import { Router } from "express";
import {
  destroyProduct,
  listCategories,
  listProducts,
  showProduct,
  storeProduct,
  updateStoredProduct,
} from "../controllers/product-controller.js";
import { authenticate } from "../middleware/auth.js";

export const productRoutes = Router();

productRoutes.get("/categories", listCategories);
productRoutes.get("/products", listProducts);
productRoutes.get("/products/:id", showProduct);
productRoutes.post("/products", authenticate, storeProduct);
productRoutes.put("/products/:id", authenticate, updateStoredProduct);
productRoutes.delete("/products/:id", authenticate, destroyProduct);

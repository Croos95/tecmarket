import { Router } from "express";
import {
  destroyProduct,
  listProducts,
  showProduct,
  storeProduct,
  updateStoredProduct,
} from "../controllers/product-controller.js";
import { authenticate } from "../middleware/auth.js";

export const productRoutes = Router();

productRoutes.get("/", listProducts);
productRoutes.get("/:id", showProduct);
productRoutes.post("/", authenticate, storeProduct);
productRoutes.put("/:id", authenticate, updateStoredProduct);
productRoutes.delete("/:id", authenticate, destroyProduct);

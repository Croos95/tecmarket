import {
  createProduct,
  deleteProduct,
  getCategories,
  getProductById,
  getProducts,
  updateProduct,
} from "../services/product-service.js";

export async function listProducts(req, res, next) {
  try {
    const products = await getProducts(req.query);
    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function listCategories(req, res) {
  res.json({ success: true, data: getCategories() });
}

export async function showProduct(req, res, next) {
  try {
    const product = await getProductById(req.params.id);

    if (!product) {
      res.status(404).json({ success: false, message: "Producto no encontrado" });
      return;
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function storeProduct(req, res, next) {
  try {
    const product = await createProduct({
      ...req.body,
      vendedor: req.user.nombre || req.body.vendedor,
      vendedorId: req.user.id,
    });
    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function updateStoredProduct(req, res, next) {
  try {
    const product = await updateProduct(req.params.id, req.body, req.user.id);

    if (!product) {
      res.status(403).json({ success: false, message: "Solo el dueño puede editar este producto" });
      return;
    }

    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function destroyProduct(req, res, next) {
  try {
    const product = await deleteProduct(req.params.id, req.user.id, req.user.nombre || req.body.vendedor);

    if (!product) {
      res.status(403).json({ success: false, message: "Solo el dueño puede eliminar este producto" });
      return;
    }

    res.json({ success: true, message: "Producto eliminado exitosamente", data: product });
  } catch (error) {
    next(error);
  }
}

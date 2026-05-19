import mongoose from "mongoose";
import { ALLOWED_CATEGORIES } from "../data/categories.js";
import { Product } from "../models/product-model.js";

function buildProductQuery(filters = {}) {
  const query = {};

  if (filters.categoria) {
    query.categoria = filters.categoria;
  }

  if (filters.vendedor) {
    query.vendedor = filters.vendedor;
  }

  if (filters.vendedorId) {
    query.vendedorId = filters.vendedorId;
  }

  if (filters.minPrecio !== undefined || filters.maxPrecio !== undefined) {
    query.precio = {};

    if (filters.minPrecio !== undefined) {
      query.precio.$gte = Number(filters.minPrecio);
    }

    if (filters.maxPrecio !== undefined) {
      query.precio.$lte = Number(filters.maxPrecio);
    }
  }

  if (filters.search) {
    query.$or = [
      { nombre: { $regex: filters.search, $options: "i" } },
      { descripcion: { $regex: filters.search, $options: "i" } },
    ];
  }

  return query;
}

export async function getProducts(filters = {}) {
  return Product.find(buildProductQuery(filters)).sort({ createdAt: -1 });
}

export async function getProductById(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Product.findById(id);
}

export function getCategories() {
  return ALLOWED_CATEGORIES;
}

export async function createProduct(productData) {
  const product = new Product(productData);
  return product.save();
}

export async function updateProduct(id, productData, ownerId) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Product.findOneAndUpdate(
    {
      _id: id,
      $or: [
        { vendedorId: ownerId },
        { vendedorId: "", vendedor: productData.vendedor },
        { vendedorId: { $exists: false }, vendedor: productData.vendedor },
      ],
    },
    productData,
    {
      new: true,
      runValidators: true,
    }
  );
}

export async function deleteProduct(id, ownerId = "", seller = "") {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  return Product.findOneAndDelete({
    _id: id,
    $or: [
      { vendedorId: ownerId },
      { vendedorId: "", vendedor: seller },
      { vendedorId: { $exists: false }, vendedor: seller },
    ],
  });
}

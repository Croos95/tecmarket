import axios from "axios";
import { env } from "../config/env.js";
import { getAuthorizationHeader } from "./jwt-service.js";
import { requestService } from "./service-client.js";

const productApi = axios.create({
  baseURL: env.productServiceUrl,
  timeout: 8000,
});

function normalizeProduct(product) {
  if (!product) return null;

  return {
    ...product,
    id: product.id || product._id,
  };
}

function normalizeProducts(products = []) {
  return products.map(normalizeProduct);
}

export async function getProducts(filters = {}) {
  const response = await requestService(
    () => productApi.get("/products", { params: filters }),
    "No se pudo comunicar con el microservicio de productos"
  );
  return normalizeProducts(response.data.data);
}

export async function getProductById(id) {
  const response = await requestService(
    () => productApi.get(`/products/${id}`),
    "No se pudo consultar el producto"
  );
  return normalizeProduct(response.data.data);
}

export async function getCategories() {
  const response = await requestService(
    () => productApi.get("/categories"),
    "No se pudieron consultar las categorias"
  );
  return response.data.data;
}

export async function searchProducts(search) {
  return getProducts({ search });
}

export async function getUserProducts(userId) {
  return getProducts({ vendedorId: userId });
}

export async function getFavoriteProducts() {
  return [];
}

export async function createProduct(productData, authToken = "") {
  const response = await requestService(
    () => productApi.post("/products", productData, { headers: getAuthorizationHeader(authToken) }),
    "No se pudo crear el producto"
  );
  return normalizeProduct(response.data.data);
}

export async function updateProduct(id, productData, ownerId, authToken = "") {
  const response = await requestService(
    () =>
      productApi.put(`/products/${id}`, { ...productData, vendedorId: ownerId }, { headers: getAuthorizationHeader(authToken) }),
    "No se pudo actualizar el producto"
  );
  return normalizeProduct(response.data.data);
}

export async function deleteProduct(id, ownerId = "", seller = "", authToken = "") {
  const response = await requestService(
    () =>
      productApi.delete(`/products/${id}`, {
        headers: getAuthorizationHeader(authToken),
        data: {
          vendedorId: ownerId,
          vendedor: seller,
        },
      }),
    "No se pudo eliminar el producto"
  );
  return normalizeProduct(response.data.data);
}

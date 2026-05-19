import { getProducts } from "../../js/api/productService.js?v=8";
import { initializeProductFilters, resetProductFilters } from "./components/product-filters.js?v=8";
import { createProductCard } from "./components/product-card.js?v=9";

const state = {
  filters: {},
  sortBy: "recent",
};

document.addEventListener("DOMContentLoaded", async () => {
  const user = getAuthenticatedUser();

  if (!user) {
    window.location.href = "../auth/login/login.html";
    return;
  }

  await initializeProductFilters();
  initializeSortControl();
  initializeClearFilters();
  await loadProducts();

  window.addEventListener("product-filters-change", async (event) => {
    updateFilters(event.detail);
    await loadProducts();
  });
});

function getAuthenticatedUser() {
  const user = localStorage.getItem("usuario");

  if (!user) return null;

  try {
    return JSON.parse(user);
  } catch (error) {
    localStorage.removeItem("usuario");
    return null;
  }
}

function initializeSortControl() {
  const sortSelect = document.querySelector("#sort-products");

  sortSelect?.addEventListener("change", async () => {
    state.sortBy = sortSelect.value;
    await loadProducts();
  });
}

function initializeClearFilters() {
  const clearFiltersButton = document.querySelector("#clear-filters");

  clearFiltersButton?.addEventListener("click", async () => {
    state.filters = {};
    resetProductFilters();
    await loadProducts();
  });
}

function updateFilters(filters) {
  state.filters = {
    ...state.filters,
    ...filters,
  };

  Object.keys(state.filters).forEach((key) => {
    if (state.filters[key] === "" || state.filters[key] === null || state.filters[key] === undefined) {
      delete state.filters[key];
    }
  });
}

async function loadProducts() {
  const grid = document.querySelector("#products-grid");
  const statusMessage = document.querySelector("#status-message");
  const productsCount = document.querySelector("#products-count");

  if (!grid || !statusMessage || !productsCount) return;

  try {
    statusMessage.textContent = "Cargando productos...";
    grid.innerHTML = "";

    const products = await getProducts(state.filters);
    const sortedProducts = sortProducts(products, state.sortBy);

    productsCount.textContent = `${sortedProducts.length} producto${sortedProducts.length === 1 ? "" : "s"}`;
    statusMessage.textContent = sortedProducts.length ? "" : "No hay productos para mostrar.";
    grid.innerHTML = sortedProducts.map(createProductCard).join("");
    initializeProductDetailLinks(grid);
  } catch (error) {
    console.error("Error cargando productos:", error);
    productsCount.textContent = "0 productos";
    statusMessage.textContent = "No se pudieron cargar los productos. Revisa que el backend este activo.";
  }
}

function initializeProductDetailLinks(grid) {
  grid.querySelectorAll(".product-card-link").forEach((link) => {
    link.addEventListener("click", () => {
      const productId = link.dataset.productId;

      if (productId) {
        sessionStorage.setItem("selectedProductId", productId);
      }
    });
  });
}

function sortProducts(products, sortBy) {
  const sortableProducts = [...products];

  if (sortBy === "price-asc") {
    return sortableProducts.sort((firstProduct, secondProduct) => firstProduct.precio - secondProduct.precio);
  }

  if (sortBy === "price-desc") {
    return sortableProducts.sort((firstProduct, secondProduct) => secondProduct.precio - firstProduct.precio);
  }

  return sortableProducts.sort((firstProduct, secondProduct) => {
    return parseProductDate(secondProduct.createdAt) - parseProductDate(firstProduct.createdAt);
  });
}

function parseProductDate(value) {
  if (!value) return 0;

  const numericDate = Number(value);

  if (Number.isFinite(numericDate)) {
    return numericDate;
  }

  const parsedDate = new Date(value).getTime();
  return Number.isFinite(parsedDate) ? parsedDate : 0;
}

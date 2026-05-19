import { getCategories } from "../../../js/api/productService.js?v=8";
import { removeUserFromStorage } from "../../../js/api/authService.js?v=8";

document.addEventListener("DOMContentLoaded", async () => {
  try {
    const headerUrl = new URL("./header.html", import.meta.url);
    const response = await fetch(headerUrl);

    if (!response.ok) {
      throw new Error("Error cargando el header");
    }

    const headerContainer = document.getElementById("header-container");

    if (!headerContainer) return;

    headerContainer.innerHTML = await response.text();
    await initializeHeaderEvents();
  } catch (error) {
    console.error("Error al cargar el header:", error);
  }
});

async function initializeHeaderEvents() {
  const logo = document.querySelector(".logo");
  const publishBtn = document.querySelector(".publish-btn");
  const profileBtn = document.querySelector(".profile-btn");
  const searchForm = document.querySelector(".search-box");
  const searchInput = document.querySelector(".search-box input");
  const navLinks = document.querySelector(".nav-links");

  if (logo) {
    logo.href = new URL("../layout.html", import.meta.url).href;
  }

  await renderCategories(navLinks);

  publishBtn?.addEventListener("click", () => {
    clearProductSessionState();
    window.location.href = new URL("../../publicarProducto/publicar.html?mode=create", import.meta.url).href;
  });

  profileBtn?.addEventListener("click", () => {
    clearProductSessionState();
    removeUserFromStorage();
    window.location.href = new URL("../../auth/login/login.html", import.meta.url).href;
  });

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    dispatchProductFilters({
      search: searchInput.value.trim(),
    });
  });
}

function clearProductSessionState() {
  sessionStorage.removeItem("editingProductId");
  sessionStorage.removeItem("selectedProductId");
}

async function renderCategories(navLinks) {
  if (!navLinks) return;

  const categories = await getCategories();
  const allButton = createCategoryButton("Todos", "");
  navLinks.appendChild(allButton);

  categories.forEach((category) => {
    navLinks.appendChild(createCategoryButton(category, category));
  });
}

function createCategoryButton(label, categoria) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;

  button.addEventListener("click", () => {
    document.querySelectorAll(".nav-links button").forEach((item) => {
      item.classList.toggle("is-active", item === button);
    });

    dispatchProductFilters({ categoria });
  });

  if (!categoria) {
    button.classList.add("is-active");
  }

  return button;
}

function dispatchProductFilters(filters) {
  window.dispatchEvent(
    new CustomEvent("product-filters-change", {
      detail: filters,
    })
  );
}

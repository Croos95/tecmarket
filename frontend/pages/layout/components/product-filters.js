import { getCategories } from "../../../js/api/productService.js?v=8";

const filterElements = {
  categoriesContainer: null,
  minPriceInput: null,
  maxPriceInput: null,
};

let selectedCategory = "";

export async function initializeProductFilters() {
  filterElements.categoriesContainer = document.querySelector("#category-filters");
  filterElements.minPriceInput = document.querySelector("#min-price");
  filterElements.maxPriceInput = document.querySelector("#max-price");

  await renderCategoryFilters();
  initializePriceFilters();
}

export function resetProductFilters() {
  selectedCategory = "";

  if (filterElements.minPriceInput) {
    filterElements.minPriceInput.value = "";
  }

  if (filterElements.maxPriceInput) {
    filterElements.maxPriceInput.value = "";
  }

  updateCategoryActiveState();
}

async function renderCategoryFilters() {
  if (!filterElements.categoriesContainer) return;

  const categories = await getCategories();
  const categoryOptions = ["Todas", ...categories];

  filterElements.categoriesContainer.innerHTML = categoryOptions.map(createCategoryButton).join("");

  filterElements.categoriesContainer.querySelectorAll(".category-filter").forEach((button) => {
    button.addEventListener("click", () => {
      selectedCategory = button.dataset.category || "";
      updateCategoryActiveState();
      dispatchProductFilters({ categoria: selectedCategory });
    });
  });
}

function createCategoryButton(category) {
  const value = category === "Todas" ? "" : category;
  const isActive = !value ? " is-active" : "";

  return `
    <button class="category-filter${isActive}" type="button" data-category="${value}">
      ${category}
    </button>
  `;
}

function updateCategoryActiveState() {
  filterElements.categoriesContainer?.querySelectorAll(".category-filter").forEach((button) => {
    button.classList.toggle("is-active", (button.dataset.category || "") === selectedCategory);
  });
}

function initializePriceFilters() {
  const updatePrices = debounce(() => {
    dispatchProductFilters({
      minPrecio: parsePriceValue(filterElements.minPriceInput?.value),
      maxPrecio: parsePriceValue(filterElements.maxPriceInput?.value),
    });
  }, 300);

  filterElements.minPriceInput?.addEventListener("input", updatePrices);
  filterElements.maxPriceInput?.addEventListener("input", updatePrices);
}

function parsePriceValue(value) {
  if (!value) return "";

  const parsedValue = Number(value);
  return Number.isNaN(parsedValue) ? "" : parsedValue;
}

function dispatchProductFilters(filters) {
  window.dispatchEvent(
    new CustomEvent("product-filters-change", {
      detail: filters,
    })
  );
}

function debounce(callback, wait) {
  let timeoutId;

  return (...args) => {
    window.clearTimeout(timeoutId);
    timeoutId = window.setTimeout(() => callback(...args), wait);
  };
}

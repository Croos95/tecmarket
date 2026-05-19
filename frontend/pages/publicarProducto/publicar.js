import {
  createProduct,
  getCategories,
  getProductById,
  updateProduct,
} from "../../js/api/productService.js?v=8";

const form = document.querySelector("#publish-form");
const titleInput = document.querySelector("#product-title");
const categorySelect = document.querySelector("#product-category");
const priceInput = document.querySelector("#product-price");
const descriptionInput = document.querySelector("#product-description");
const locationSelect = document.querySelector("#product-location");
const imageInput = document.querySelector("#product-images");
const photoPreviewList = document.querySelector("#photo-preview-list");
const message = document.querySelector("#form-message");
const selectedPhotos = [];
const MAX_PHOTOS = 4;
const MAX_IMAGE_SIZE = 900;
const IMAGE_QUALITY = 0.76;
let editingProductId = "";

const preview = {
  image: document.querySelector("#preview-image"),
  name: document.querySelector("#preview-name"),
  price: document.querySelector("#preview-price"),
  badge: document.querySelector("#preview-badge"),
  location: document.querySelector("#preview-location"),
};

document.addEventListener("DOMContentLoaded", async () => {
  const user = getAuthenticatedUser();
  const isEditMode = isEditModeRequested();

  if (!user) {
    window.location.href = "../auth/login/login.html";
    return;
  }

  editingProductId = getEditingProductId();

  if (isEditMode) {
    setEditModeUi();
  } else {
    setCreateModeUi();
  }

  await loadCategories();
  initializePreviewEvents();
  initializeSubmit(user);

  if (isEditMode && editingProductId) {
    showMessage("Cargando datos del producto...", "");
    await initializeEditMode(editingProductId, user);
    return;
  }

  if (isEditMode && !editingProductId) {
    showMessage("No se pudo identificar el producto para editar. Vuelve al detalle e intenta de nuevo.", "error");
    disableForm();
  }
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

function getEditingProductId() {
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get("id") || params.get("productId");
  const mode = params.get("mode");

  if (mode === "create") {
    clearProductSessionState();
    return "";
  }

  if (queryId) {
    sessionStorage.setItem("editingProductId", queryId);
    return queryId;
  }

  if (mode === "edit") {
    return sessionStorage.getItem("editingProductId") || sessionStorage.getItem("selectedProductId") || "";
  }

  // Si no hay parámetros de URL, verifica sessionStorage
  const storedId = sessionStorage.getItem("editingProductId") || sessionStorage.getItem("selectedProductId");
  return storedId || "";
}

function isEditModeRequested() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get("mode");
  const id = params.get("id") || params.get("productId");

  // Si mode=edit explícitamente, es edición
  if (mode === "edit") {
    return true;
  }

  // Si mode=create explícitamente, es creación
  if (mode === "create") {
    return false;
  }

  // Si hay un ID sin especificar modo, es edición
  if (id) {
    return true;
  }

  // Si no hay parámetros en URL, verifica sessionStorage para edición
  const hasStoredId = sessionStorage.getItem("editingProductId") || sessionStorage.getItem("selectedProductId");
  if (hasStoredId) {
    return true;
  }

  // Por defecto, es creación
  return false;
}

function clearProductSessionState() {
  sessionStorage.removeItem("editingProductId");
  sessionStorage.removeItem("selectedProductId");
}

function setCreateModeUi() {
  document.title = "Publicar producto - TecMarket";
  document.querySelector(".page-heading .eyebrow").textContent = "Nuevo anuncio";
  document.querySelector(".page-heading h1").textContent = "Vender articulo";
  document.querySelector(".page-heading p").textContent = "Completa los detalles para publicar tu producto en el campus.";
  document.querySelectorAll(".publish-action").forEach((button) => {
    button.textContent = "Publicar ahora";
  });
  form?.setAttribute("data-mode", "create");
}

function setEditModeUi() {
  document.title = "Editar producto - TecMarket";
  document.querySelector(".page-heading .eyebrow").textContent = "Edicion de anuncio";
  document.querySelector(".page-heading h1").textContent = "Editar articulo";
  document.querySelector(".page-heading p").textContent = "Actualiza los detalles de tu producto publicado.";
  document.querySelectorAll(".publish-action").forEach((button) => {
    button.textContent = "Guardar cambios";
  });
  form?.setAttribute("data-mode", "edit");
}

async function loadCategories() {
  if (!categorySelect) return;

  try {
    const categories = await getCategories();

    categories.forEach((category) => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categorySelect.appendChild(option);
    });
  } catch (error) {
    showMessage("No se pudieron cargar las categorias.", "error");
  }
}

function initializePreviewEvents() {
  titleInput?.addEventListener("input", updatePreviewTitle);
  priceInput?.addEventListener("input", updatePreviewPrice);
  locationSelect?.addEventListener("change", updatePreviewLocation);
  imageInput?.addEventListener("change", handleImageSelection);

  document.querySelectorAll('input[name="estado"]').forEach((radio) => {
    radio.addEventListener("change", updatePreviewCondition);
  });
}

function initializeSubmit(user) {
  form?.addEventListener("submit", async (event) => {
    event.preventDefault();

    const productData = getProductData(user);
    const validationMessage = validateProduct(productData);

    if (validationMessage) {
      showMessage(validationMessage, "error");
      return;
    }

    await submitProduct(productData, editingProductId);
  });
}

function getProductData(user) {
  return {
    nombre: titleInput.value.trim(),
    categoria: categorySelect.value,
    precio: Number(priceInput.value),
    descripcion: descriptionInput.value.trim(),
    estado: document.querySelector('input[name="estado"]:checked')?.value || "Nuevo",
    ubicacion: locationSelect.value,
    vendedor: user.nombre || user.email || "Estudiante",
    vendedorId: user.id,
    fotos: selectedPhotos.map((photo) => photo.dataUrl),
  };
}

function validateProduct(productData) {
  if (!productData.nombre) return "Escribe el titulo del producto.";
  if (!productData.categoria) return "Selecciona una categoria.";
  if (!Number.isFinite(productData.precio) || productData.precio <= 0) return "Ingresa un precio mayor a cero.";
  if (!productData.ubicacion) return "Selecciona un punto de entrega.";

  return "";
}

async function submitProduct(productData, productId) {
  setSubmitState(true);
  showMessage(productId ? "Guardando cambios..." : "Publicando producto...", "");

  try {
    if (productId) {
      const updatedProduct = await updateProduct(productId, productData);

      if (!updatedProduct) {
        showMessage("Solo el dueño de la publicacion puede editar este producto.", "error");
        return;
      }
    } else {
      await createProduct(productData);
    }

    showMessage(productId ? "Producto actualizado correctamente." : "Producto publicado correctamente. Redirigiendo al panel...", "success");

    window.setTimeout(() => {
      if (productId) {
        // Para ediciones, mantén el ID en sessionStorage para detalle.html
        sessionStorage.setItem("selectedProductId", productId);
        window.location.href = `../detalleProducto/detalle.html?id=${productId}`;
      } else {
        // Para nuevos productos, limpia todo
        clearProductSessionState();
        window.location.href = "../layout/layout.html";
      }
    }, 900);
  } catch (error) {
    console.error("Error publicando producto:", error);
    showMessage(getSubmitErrorMessage(error), "error");
  } finally {
    setSubmitState(false);
  }
}

function getSubmitErrorMessage(error) {
  if (error.message?.toLowerCase().includes("too large")) {
    return "Las fotos son demasiado pesadas. Quita una foto o intenta con imagenes mas pequenas.";
  }

  return "No se pudo guardar el producto. Revisa que el backend este activo.";
}

async function initializeEditMode(productId, user) {
  try {
    const product = await getProductById(productId);

    if (!product) {
      showMessage("No se encontro el producto que quieres editar.", "error");
      disableForm();
      return;
    }

    if (!isProductOwner(product, user)) {
      showMessage("Solo el dueño de la publicacion puede editar este producto.", "error");
      disableForm();
      return;
    }

    fillForm(product);
    showMessage("Datos cargados. Puedes editar tu publicacion.", "success");
  } catch (error) {
    console.error("Error cargando producto para editar:", error);
    showMessage("No se pudo cargar el producto para editar.", "error");
    disableForm();
  }
}

function isProductOwner(product, user) {
  return product.vendedorId === user.id || product.vendedor === user.nombre || product.vendedor === user.email;
}

function fillForm(product) {
  titleInput.value = product.nombre || "";
  ensureCategoryOption(product.categoria);
  categorySelect.value = product.categoria || "";
  priceInput.value = product.precio || "";
  descriptionInput.value = product.descripcion || "";
  locationSelect.value = product.ubicacion || "";

  const conditionInput = document.querySelector(`input[name="estado"][value="${product.estado || "Nuevo"}"]`);
  if (conditionInput) conditionInput.checked = true;

  selectedPhotos.splice(0, selectedPhotos.length, ...(product.fotos || []).map((photo) => {
    return {
      id: crypto.randomUUID(),
      dataUrl: photo,
    };
  }));

  renderPhotoPreviews();
  updatePreviewTitle();
  updatePreviewPrice();
  updatePreviewLocation();
  updatePreviewCondition();
  updatePreviewImage();
}

function ensureCategoryOption(category) {
  if (!category || !categorySelect) return;

  const exists = Array.from(categorySelect.options).some((option) => option.value === category);

  if (exists) return;

  const option = document.createElement("option");
  option.value = category;
  option.textContent = category;
  categorySelect.appendChild(option);
}

function disableForm() {
  form?.querySelectorAll("input, select, textarea, button").forEach((element) => {
    element.disabled = true;
  });
}

function updatePreviewTitle() {
  preview.name.textContent = titleInput.value.trim() || "Titulo del articulo...";
}

function updatePreviewPrice() {
  const value = Number(priceInput.value);
  preview.price.textContent = formatPrice(Number.isFinite(value) ? value : 0);
}

function updatePreviewLocation() {
  preview.location.textContent = locationSelect.value || "Ubicacion...";
}

function updatePreviewCondition() {
  const condition = document.querySelector('input[name="estado"]:checked')?.value || "Nuevo";
  preview.badge.textContent = condition;
}

async function handleImageSelection() {
  const files = Array.from(imageInput.files || []);
  const remainingSlots = MAX_PHOTOS - selectedPhotos.length;
  const validFiles = files.filter((file) => file.type.startsWith("image/")).slice(0, remainingSlots);

  if (!validFiles.length) {
    imageInput.value = "";
    return;
  }

  showMessage("Optimizando fotos...", "");
  const photos = await Promise.all(validFiles.map(createOptimizedPhoto));
  selectedPhotos.push(...photos);
  imageInput.value = "";
  renderPhotoPreviews();
  updatePreviewImage();
  showMessage("", "");
}

async function createOptimizedPhoto(file) {
  const dataUrl = await readPhotoFile(file);
  const optimizedDataUrl = await resizeImage(dataUrl);

  return {
    id: crypto.randomUUID(),
    dataUrl: optimizedDataUrl,
  };
}

function readPhotoFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.addEventListener("load", () => {
      resolve(reader.result);
    });

    reader.addEventListener("error", reject);
    reader.readAsDataURL(file);
  });
}

function resizeImage(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.addEventListener("load", () => {
      const scale = Math.min(1, MAX_IMAGE_SIZE / Math.max(image.width, image.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.width * scale);
      canvas.height = Math.round(image.height * scale);

      const context = canvas.getContext("2d");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", IMAGE_QUALITY));
    });

    image.addEventListener("error", reject);
    image.src = dataUrl;
  });
}

function renderPhotoPreviews() {
  if (!photoPreviewList) return;

  const thumbnails = selectedPhotos.map((photo) => {
    return `
      <div class="photo-thumb" style="background-image: url('${photo.dataUrl}')">
        <button class="photo-remove" type="button" data-photo-id="${photo.id}" aria-label="Quitar foto">x</button>
      </div>
    `;
  });

  const placeholders = Array.from({ length: MAX_PHOTOS - selectedPhotos.length }, () => {
    return '<div class="photo-placeholder" aria-hidden="true">+</div>';
  });

  photoPreviewList.innerHTML = [...thumbnails, ...placeholders].join("");
  photoPreviewList.querySelectorAll(".photo-remove").forEach((button) => {
    button.addEventListener("click", () => removePhoto(button.dataset.photoId));
  });
}

function removePhoto(photoId) {
  const photoIndex = selectedPhotos.findIndex((photo) => photo.id === photoId);

  if (photoIndex === -1) return;

  selectedPhotos.splice(photoIndex, 1);
  renderPhotoPreviews();
  updatePreviewImage();
}

function updatePreviewImage() {
  const firstPhoto = selectedPhotos[0];

  if (!firstPhoto) {
    preview.image.style.backgroundImage = "";
    preview.image.classList.remove("has-image");
    return;
  }

  preview.image.style.backgroundImage = `url("${firstPhoto.dataUrl}")`;
  preview.image.classList.add("has-image");
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value || 0);
}

function showMessage(text, type) {
  if (!message) return;

  message.textContent = text;
  message.classList.toggle("is-error", type === "error");
  message.classList.toggle("is-success", type === "success");
}

function setSubmitState(isSubmitting) {
  document.querySelectorAll(".publish-action").forEach((button) => {
    button.disabled = isSubmitting;
    button.textContent = isSubmitting ? "Guardando..." : editingProductId ? "Guardar cambios" : "Publicar ahora";
  });
}

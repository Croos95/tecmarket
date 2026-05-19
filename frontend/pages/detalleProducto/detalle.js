import { deleteProduct, getProductById } from "../../js/api/productService.js?v=8";

const statusMessage = document.querySelector("#status-message");
const detailSection = document.querySelector("#product-detail");
const mainPhoto = document.querySelector("#main-photo");
const thumbnails = document.querySelector("#photo-thumbnails");
const interestButton = document.querySelector("#interest-button");
const interestMessage = document.querySelector("#interest-message");
const editProductButton = document.querySelector("#edit-product-button");
const deleteProductButton = document.querySelector("#delete-product-button");

document.addEventListener("DOMContentLoaded", async () => {
  const user = getAuthenticatedUser();

  if (!user) {
    window.location.href = "../auth/login/login.html";
    return;
  }

  const productId = getProductIdFromUrl();

  if (!productId) {
    showStatus("No se encontro el producto solicitado.");
    return;
  }

  await loadProduct(productId, user);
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

function getProductIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const queryId = params.get("id");

  if (queryId) return queryId;

  const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const hashId = hashParams.get("id");

  if (hashId) return hashId;

  const pathId = window.location.pathname.split("/").find((segment) => /^[a-f0-9]{24}$/i.test(segment));

  if (pathId) return pathId;

  return sessionStorage.getItem("selectedProductId") || "";
}

async function loadProduct(productId, user) {
  try {
    const product = await getProductById(productId);

    if (!product) {
      showStatus("El producto ya no esta disponible.");
      return;
    }

    renderProduct(product);
    initializeInterestAction(product, user);
    renderOwnerActions(product, user, productId);
    showStatus("");
    detailSection.hidden = false;
  } catch (error) {
    console.error("Error cargando producto:", error);
    showStatus("No se pudo cargar el producto. Revisa que el backend este activo.");
  }
}

function renderProduct(product) {
  const safeProduct = normalizeProduct(product);

  setText("#product-category", safeProduct.category);
  setText("#product-name", safeProduct.name);
  setText("#product-price", formatPrice(safeProduct.price));
  setText("#product-condition", safeProduct.condition);
  setText("#product-location", safeProduct.location);
  setText("#product-seller", safeProduct.seller);
  setText("#product-description", safeProduct.description);
  renderGallery(safeProduct.photos, safeProduct.category);
}

function normalizeProduct(product) {
  const category = product.categoria || "Producto";

  return {
    name: product.nombre || "Producto sin titulo",
    description: product.descripcion || "Sin descripcion disponible.",
    price: Number(product.precio) || 0,
    category,
    condition: product.estado || category,
    location: product.ubicacion || "Campus",
    seller: product.vendedor || "Estudiante",
    photos: Array.isArray(product.fotos) ? product.fotos.filter(Boolean) : [],
  };
}

function renderGallery(photos, category) {
  if (!photos.length) {
    mainPhoto.classList.remove("has-image");
    mainPhoto.style.backgroundImage = "";
    mainPhoto.querySelector("span").textContent = category;
    thumbnails.innerHTML = "";
    return;
  }

  setMainPhoto(photos[0]);
  thumbnails.innerHTML = photos.map((photo, index) => {
    const activeClass = index === 0 ? " is-active" : "";
    return `<button class="thumbnail-button${activeClass}" type="button" style="background-image: url('${photo}')" data-photo="${encodeURIComponent(photo)}" aria-label="Ver foto ${index + 1}"></button>`;
  }).join("");

  thumbnails.querySelectorAll(".thumbnail-button").forEach((button) => {
    button.addEventListener("click", () => {
      setMainPhoto(decodeURIComponent(button.dataset.photo));
      thumbnails.querySelectorAll(".thumbnail-button").forEach((item) => {
        item.classList.toggle("is-active", item === button);
      });
    });
  });
}

function setMainPhoto(photo) {
  mainPhoto.style.backgroundImage = `url('${photo}')`;
  mainPhoto.classList.add("has-image");
}

function initializeInterestAction(product, user) {
  interestButton?.addEventListener("click", () => {
    const seller = product.vendedor || "el vendedor";
    const buyer = user.nombre || user.email || "un estudiante";
    const message = `Hola ${seller}, soy ${buyer}. Me interesa tu producto: ${product.nombre}. ¿Sigue disponible?`;

    navigator.clipboard?.writeText(message);
    interestMessage.textContent = "Mensaje copiado. Puedes enviarlo al vendedor por el canal que hayan acordado.";
  });
}

function renderOwnerActions(product, user, productId) {
  if (!isProductOwner(product, user)) return;

  if (editProductButton) {
    editProductButton.hidden = false;
    editProductButton.addEventListener("click", () => {
      goToEditProduct(product.id || product._id || productId);
    });
  }

  if (!deleteProductButton) return;

  deleteProductButton.hidden = false;
  deleteProductButton.addEventListener("click", async () => {
    await handleDeleteProduct(product, user);
  });
}

function goToEditProduct(productId) {
  if (!productId) {
    interestMessage.textContent = "No se pudo abrir la edicion porque falta el id del producto.";
    return;
  }

  try {
    sessionStorage.setItem("editingProductId", productId);
    sessionStorage.setItem("selectedProductId", productId);
  } catch (error) {
    console.warn("No se pudo guardar el id de edicion en sessionStorage:", error);
  }

  const editUrl = new URL("../publicarProducto/publicar.html", window.location.href);
  editUrl.searchParams.set("mode", "edit");
  editUrl.searchParams.set("id", productId);
  window.location.assign(editUrl.href);
}

function isProductOwner(product, user) {
  return product.vendedorId === user.id || product.vendedor === user.nombre || product.vendedor === user.email;
}

async function handleDeleteProduct(product, user) {
  const confirmed = window.confirm("Esta accion eliminara la publicacion. ¿Quieres continuar?");

  if (!confirmed) return;

  deleteProductButton.disabled = true;
  deleteProductButton.textContent = "Eliminando...";

  try {
    const deletedProduct = await deleteProduct(product.id, {
      vendedorId: user.id,
      vendedor: user.nombre || user.email || "Estudiante",
    });

    if (!deletedProduct) {
      interestMessage.textContent = "Solo el dueño de la publicacion puede eliminar este producto.";
      return;
    }

    interestMessage.textContent = "Publicacion eliminada. Redirigiendo...";
    clearProductSessionState();
    window.setTimeout(() => {
      window.location.href = "../layout/layout.html";
    }, 800);
  } catch (error) {
    console.error("Error eliminando producto:", error);
    interestMessage.textContent = "No se pudo eliminar la publicacion.";
  } finally {
    deleteProductButton.disabled = false;
    deleteProductButton.textContent = "Eliminar publicacion";
  }
}

function clearProductSessionState() {
  sessionStorage.removeItem("editingProductId");
  sessionStorage.removeItem("selectedProductId");
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}

function showStatus(message) {
  if (statusMessage) statusMessage.textContent = message;
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value || 0);
}

const CATEGORY_INITIALS = {
  Laptops: "LP",
  Celulares: "CL",
  Libros: "LB",
  Ropa: "RP",
  Accesorios: "AC",
};

export function createProductCard(product) {
  const safeProduct = normalizeProduct(product);
  const detailUrl = `../detalleProducto/detalle.html?id=${encodeURIComponent(safeProduct.id)}`;

  return `
    <a class="product-card-link" href="${detailUrl}" data-product-id="${escapeHtml(safeProduct.id)}">
      <article class="product-card" data-product-id="${escapeHtml(safeProduct.id)}">
        <div class="product-media product-media-${getCategoryClass(safeProduct.category)}">
          <span class="product-badge">${escapeHtml(safeProduct.condition)}</span>
          ${safeProduct.coverPhoto ? `<img src="${escapeHtml(safeProduct.coverPhoto)}" alt="${escapeHtml(safeProduct.name)}" />` : ""}
          <span class="category-initial">${escapeHtml(getCategoryInitial(safeProduct.category))}</span>
        </div>

        <div class="product-body">
          <h3>${escapeHtml(safeProduct.name)}</h3>
          <p class="product-description">${escapeHtml(safeProduct.description)}</p>
          <span class="product-price">${formatPrice(safeProduct.price)}</span>

          <div class="product-footer">
            <span class="product-seller">${escapeHtml(safeProduct.seller)}</span>
            <span class="product-location">${escapeHtml(safeProduct.location)}</span>
          </div>

          <span class="product-detail-link">Ver detalles</span>
        </div>
      </article>
    </a>
  `;
}

function normalizeProduct(product) {
  const category = product.categoria || "Producto";

  return {
    id: product.id || "",
    name: product.nombre || "Producto sin titulo",
    description: product.descripcion || "Sin descripcion disponible.",
    price: Number(product.precio) || 0,
    category,
    seller: product.vendedor || "Estudiante",
    location: product.ubicacion || "Campus",
    condition: product.estado || category,
    coverPhoto: Array.isArray(product.fotos) ? product.fotos.find(Boolean) : "",
  };
}

function getCategoryInitial(category) {
  return CATEGORY_INITIALS[category] || category.slice(0, 2).toUpperCase();
}

function getCategoryClass(category) {
  return category
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");
}

function formatPrice(value) {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(value || 0);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

const GRAPHQL_ENDPOINT = "http://localhost:3000/graphql";

function getAuthHeaders() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function executeGraphQL(query, variables = {}) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const data = await response.json();

  if (data.errors) {
    throw new Error(data.errors[0].message);
  }

  return data.data;
}

export async function getProducts(filters = {}) {
  const query = `
    query Products($filters: ProductFiltersInput) {
      products(filters: $filters) {
        id
        nombre
        descripcion
        precio
        categoria
        vendedor
        vendedorId
        estado
        ubicacion
        fotos
        createdAt
      }
    }
  `;

  const data = await executeGraphQL(query, { filters });
  return data.products || [];
}

export async function getProductById(id) {
  const query = `
    query Product($id: ID!) {
      product(id: $id) {
        id
        nombre
        descripcion
        precio
        categoria
        vendedor
        vendedorId
        estado
        ubicacion
        fotos
        createdAt
      }
    }
  `;

  const data = await executeGraphQL(query, { id });
  return data.product;
}

export async function getCategories() {
  const query = `
    query Categories {
      categories
    }
  `;

  const data = await executeGraphQL(query);
  return data.categories || [];
}

export async function createProduct(productData) {
  const mutation = `
    mutation CreateProduct($input: CreateProductInput!) {
      createProduct(input: $input) {
        id
        nombre
        descripcion
        precio
        categoria
        vendedor
        vendedorId
        estado
        ubicacion
        fotos
        createdAt
      }
    }
  `;

  const data = await executeGraphQL(mutation, { input: productData });
  return data.createProduct;
}

export async function updateProduct(id, productData) {
  const mutation = `
    mutation UpdateProduct($id: ID!, $input: UpdateProductInput!) {
      updateProduct(id: $id, input: $input) {
        id
        nombre
        descripcion
        precio
        categoria
        vendedor
        vendedorId
        estado
        ubicacion
        fotos
        updatedAt
      }
    }
  `;

  const data = await executeGraphQL(mutation, { id, input: productData });
  return data.updateProduct;
}

export async function deleteProduct(id, ownerData) {
  const mutation = `
    mutation DeleteProduct($id: ID!, $input: DeleteProductInput!) {
      deleteProduct(id: $id, input: $input) {
        id
      }
    }
  `;

  try {
    const data = await executeGraphQL(mutation, { id, input: ownerData });
    return data.deleteProduct;
  } catch (error) {
    if (!shouldUseLegacyDelete(error)) {
      throw error;
    }

    return deleteProductLegacy(id);
  }
}

async function deleteProductLegacy(id) {
  const mutation = `
    mutation DeleteProduct($id: ID!) {
      deleteProduct(id: $id) {
        id
      }
    }
  `;

  const data = await executeGraphQL(mutation, { id });
  return data.deleteProduct;
}

function shouldUseLegacyDelete(error) {
  const message = error.message || "";

  return message.includes("Unknown argument") || message.includes("was not provided");
}

export async function searchProducts(search) {
  return getProducts({ search });
}

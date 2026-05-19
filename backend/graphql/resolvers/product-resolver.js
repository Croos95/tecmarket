import {
  createProduct,
  deleteProduct,
  getCategories,
  getFavoriteProducts,
  getProductById,
  getProducts,
  getUserProducts,
  searchProducts,
  updateProduct,
} from "../../services/product-service.js";

function requireAuthentication(context) {
  if (!context.user) {
    throw new Error("Debes iniciar sesion para realizar esta accion");
  }
}

export const productResolver = {
  Query: {
    products: async (_, { filters }) => getProducts(filters),
    product: async (_, { id }) => getProductById(id),
    categories: async () => getCategories(),
    searchProducts: async (_, { search }) => searchProducts(search),
    favoriteProducts: async (_, { userId }) => getFavoriteProducts(userId),
    userProducts: async (_, { userId }) => getUserProducts(userId),
  },
  Mutation: {
    createProduct: async (_, { input }, context) => {
      requireAuthentication(context);
      return createProduct(
        {
          ...input,
          vendedor: context.user.nombre || input.vendedor,
          vendedorId: context.user.id,
        },
        context.authToken
      );
    },
    updateProduct: async (_, { id, input }, context) => {
      requireAuthentication(context);
      return updateProduct(id, input, context.user.id, context.authToken);
    },
    deleteProduct: async (_, { id, input }, context) => {
      requireAuthentication(context);
      return deleteProduct(id, context.user.id, context.user.nombre || input.vendedor, context.authToken);
    },
  },
};

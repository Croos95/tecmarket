import { getUserById, getUsers } from "../../services/user-service.js";

function requireAuthentication(context) {
  if (!context.user) {
    throw new Error("Debes iniciar sesion para consultar usuarios");
  }
}

export const userResolver = {
  Query: {
    users: async (_, args, context) => {
      requireAuthentication(context);
      return getUsers(context.authToken);
    },
    userId: async (_, { id }, context) => {
      requireAuthentication(context);
      return getUserById(id, context.authToken);
    },
  },
};

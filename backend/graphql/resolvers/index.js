import { productResolver } from "./product-resolver.js";
import { userResolver } from "./user-resolver.js";

export const resolvers = {
  Query: {
    ...productResolver.Query,
    ...userResolver.Query,
  },
  Mutation: {
    ...productResolver.Mutation,
  },
};

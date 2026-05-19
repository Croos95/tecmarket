import { ApolloServer } from "apollo-server-express";
import { env } from "../../config/env.js";
import { logger } from "../../config/logger.js";
import { resolvers } from "../resolvers/index.js";
import { typeDefs } from "../typeDefs/index.js";
import { getTokenFromHeader, verifyToken } from "../../services/jwt-service.js";

export async function startApolloServer(app) {
  const apolloServer = new ApolloServer({
    typeDefs,
    resolvers,
    context: ({ req }) => {
      const authToken = getTokenFromHeader(req.headers.authorization);
      let user = null;

      if (authToken) {
        user = verifyToken(authToken);
      }

      return {
        authToken,
        user,
      };
    },
  });

  logger.info("Starting Apollo Server in API Gateway...");
  await apolloServer.start();

  apolloServer.applyMiddleware({
    app,
    path: env.graphqlPath,
  });

  return apolloServer;
}

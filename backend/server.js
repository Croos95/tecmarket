import { createApp } from "./config/app.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";
import { startApolloServer } from "./graphql/schemas/apollo-server.js";

async function startServer() {
  try {
    const app = createApp();

    await startApolloServer(app);

    app.listen(env.port, () => {
      logger.info(`API Gateway running at http://localhost:${env.port}`);
      logger.info(`GraphQL endpoint available at http://localhost:${env.port}${env.graphqlPath}`);
    });
  } catch (error) {
    logger.error({ err: error }, "Gateway startup error");
    process.exit(1);
  }
}

startServer();

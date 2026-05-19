import { createApp } from "./config/app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";
import { logger } from "./config/logger.js";

async function startServer() {
  try {
    const app = createApp();

    await connectDatabase();

    app.listen(env.port, () => {
      logger.info(`Product service running at http://localhost:${env.port}`);
    });
  } catch (error) {
    logger.error({ err: error }, "Product service startup error");
    process.exit(1);
  }
}

startServer();

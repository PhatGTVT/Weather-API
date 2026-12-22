import { app } from "./app.js";
import { redis } from "./cache/redis.js";
import { config } from "./config.js";

const server = app.listen(config.PORT, (error) => {
  if (error) {
    throw error;
  }
  console.log(`Server listening on http://localhost:${config.PORT}`);
});

async function shutdown() {
  server.close();
  await redis.quit().catch(() => undefined);
  process.exit(0);
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

import { env } from "./config/env";
import { prisma } from "./db/prisma";
import { app } from "./app";

const server = app.listen(env.PORT, () => {
  console.log(`TestOps backend listening on http://localhost:${env.PORT}${env.API_PREFIX}`);
});

const shutdown = async () => {
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

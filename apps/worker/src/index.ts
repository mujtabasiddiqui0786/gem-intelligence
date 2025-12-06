import { workers } from "./queues/index.js";
import { prisma } from "./config/prisma.js";

console.log("Worker starting...");

const shutdown = async () => {
  console.log("Shutting down workers...");
  await Promise.all(workers.map((w) => w.close()));
  await prisma.$disconnect();
  process.exit(0);
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);


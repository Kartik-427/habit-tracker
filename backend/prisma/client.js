const { PrismaClient } = require("@prisma/client");

// Reuse one client across module reloads to avoid exhausting the DB pool.
const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

module.exports = prisma;

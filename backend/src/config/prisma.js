const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

// 1. Adapter create pannuvom (database connection string kuduthu)
const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL,
});

// 2. Adapter-ah PrismaClient-ku pass pannuvom
const prisma = new PrismaClient({ adapter });

module.exports = prisma;
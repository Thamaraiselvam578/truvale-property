// Prisma database client singleton
const { PrismaClient } = require('@prisma/client');
const config = require('../config');

const prisma = new PrismaClient({
  log: config.IS_PRODUCTION ? ['error', 'warn'] : ['query', 'info', 'warn', 'error'],
});

module.exports = prisma;

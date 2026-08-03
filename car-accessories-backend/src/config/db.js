/**
 * Prisma Client singleton.
 * Import this everywhere you need DB access instead of creating `new PrismaClient()`
 * in multiple files — avoids exhausting MySQL's connection pool.
 */
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
});

module.exports = prisma;

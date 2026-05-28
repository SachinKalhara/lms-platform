// utils/prisma.ts
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// 1. PostgreSQL සඳහා සම්බන්ධතා සංචිතයක් (Connection Pool) සෑදීම
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 2. Prisma v7 සඳහා අදාළ Adapter එක සෑදීම
const adapter = new PrismaPg(pool);

// 3. Adapter එක හරහා PrismaClient අනිවාර්යයෙන්ම නිර්මාණය කිරීම
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;
import { PrismaClient } from '@prisma/client'
import { Pool } from '@neondatabase/serverless'
import { PrismaNeon } from '@prisma/adapter-neon'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const connectionString = process.env.DATABASE_URL!
const pool = new Pool({ connectionString })
// @ts-ignore: Type mismatch between Neon Pool and Prisma adapter config
const adapter = new PrismaNeon(pool as any)

// @ts-ignore: Next-on-pages type workaround for missing adapter property
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter } as any)

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

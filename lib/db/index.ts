import { PrismaClient } from '@prisma/client'
import { loadEnvFromFile } from '../env-loader'
import { testProductionPrisma } from './production-prisma'

// Load environment variables from .env file first
loadEnvFromFile()

// Extend globalThis for better TypeScript support
declare const globalThis: {
  prismaGlobal: PrismaClient | undefined
} & typeof global

// Single source of truth for database connection
const prisma = globalThis.prismaGlobal ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

// In development, store in globalThis to survive hot reloads
if (process.env.NODE_ENV === 'development') {
  globalThis.prismaGlobal = prisma
}

export const connectToDatabase = async (
  DATABASE_URL = process.env.DATABASE_URL
): Promise<{ isMock: boolean; prisma: PrismaClient | null }> => {
  console.log('🔌 Attempting database connection...')
  console.log('Environment:', process.env.NODE_ENV)
  console.log('DATABASE_URL exists:', !!DATABASE_URL)
  console.log('DATABASE_URL length:', DATABASE_URL?.length || 0)
  
  // If no DATABASE_URL, return mock connection
  if (!DATABASE_URL) {
    console.log('📝 No DATABASE_URL found, using mock data mode')
    return { isMock: true, prisma: null }
  }

  try {
    console.log('🔍 Testing database connection...')
    console.log('🔍 DATABASE_URL format:', DATABASE_URL.startsWith('postgresql://') ? 'PostgreSQL' : 'Other')
    
    // In production, try the production Prisma client first
    if (process.env.NODE_ENV === 'production') {
      console.log('🏭 Production mode: testing production Prisma client...')
      const productionTest = await testProductionPrisma()
      
      if (productionTest.success) {
        console.log('✅ Production Prisma client working, using it')
        return { prisma: productionTest.client, isMock: false }
      } else {
        console.log('⚠️ Production Prisma client failed, falling back to standard client')
      }
    }
    
    // Test the connection by running a simple query
    await prisma.$queryRaw`SELECT 1`
    console.log('✅ Database connection successful')
    
    return { prisma, isMock: false }
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    
    // Check for specific Prisma engine errors
    if (error instanceof Error && error.message.includes('Query Engine')) {
      console.error('❌ Prisma Query Engine not found. This is a build/deployment issue.')
      console.error('❌ The Prisma engine binaries are missing from the production build.')
      
      if (process.env.NODE_ENV === 'production') {
        throw new Error('Prisma Query Engine not found. Please redeploy with proper Prisma setup.')
      }
    }
    
    // In production, we might want to be more strict about database connections
    if (process.env.NODE_ENV === 'production') {
      console.error('Production database connection failed. Check your DATABASE_URL and database status.')
    }
    
    return { isMock: true, prisma: null }
  }
}

export const clearDatabaseCache = () => {
  console.log('🔄 Database cache cleared (Prisma handles connection pooling)')
}

export const forceRefreshDatabaseConnection = async () => {
  console.log('🔄 Force refreshing database connection...')
  try {
    if (prisma) {
      await prisma.$disconnect()
    }
    return connectToDatabase()
  } catch (error) {
    console.error('Failed to refresh database connection:', error)
    return { isMock: true, prisma: null }
  }
}

export const isUsingMockData = () => {
  return !process.env.DATABASE_URL
}

export const closeGlobalPrisma = async () => {
  console.log('🔌 Closing Prisma client...')
  try {
    if (prisma) {
      await prisma.$disconnect()
    }
  } catch (error) {
    console.error('Error closing Prisma client:', error)
  }
}

/**
 * Check Prisma client status and provide debugging information
 */
export const checkPrismaStatus = () => {
  const status = {
    hasPrismaClient: !!prisma,
    prismaClientType: prisma ? typeof prisma : 'undefined',
    hasQueryRaw: prisma ? typeof prisma.$queryRaw === 'function' : false,
    hasConnect: prisma ? typeof prisma.$connect === 'function' : false,
    hasDisconnect: prisma ? typeof prisma.$disconnect === 'function' : false,
    environment: process.env.NODE_ENV,
    hasDatabaseUrl: !!process.env.DATABASE_URL,
    databaseUrlLength: process.env.DATABASE_URL?.length || 0,
  }
  
  console.log('🔍 Prisma client status:', status)
  return status
}

// Export initialization functions
export { initializeDatabase } from './init'

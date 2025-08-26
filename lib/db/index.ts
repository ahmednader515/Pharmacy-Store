import { PrismaClient } from '@prisma/client'
import { loadEnvFromFile } from '../env-loader'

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
) => {
  console.log('🔌 Attempting database connection...')
  console.log('Environment:', process.env.NODE_ENV)
  console.log('DATABASE_URL exists:', !!DATABASE_URL)
  console.log('DATABASE_URL length:', DATABASE_URL?.length || 0)
  
  // In production, we should always have a DATABASE_URL
  if (process.env.NODE_ENV === 'production' && !DATABASE_URL) {
    console.error('❌ Production mode requires DATABASE_URL environment variable')
    console.error('Please check your Vercel environment variables configuration')
    throw new Error('DATABASE_URL is required in production mode')
  }

  // If no DATABASE_URL in development, return mock connection
  if (!DATABASE_URL) {
    console.log('📝 No DATABASE_URL found, using mock data mode (development only)')
    return { isMock: true, prisma: null }
  }

  try {
    console.log('🔍 Testing database connection...')
    console.log('🔍 DATABASE_URL format:', DATABASE_URL.startsWith('postgresql://') ? 'PostgreSQL' : 'Other')
    
    // Test the connection by running a simple query
    await prisma.$queryRaw`SELECT 1`
    console.log('✅ Database connection successful')
    
    // Additional validation for production
    if (process.env.NODE_ENV === 'production') {
      try {
        // Test a more complex query to ensure full connectivity
        const result = await prisma.$queryRaw`SELECT current_database(), current_user, version()`
        console.log('✅ Production database validation successful:', result)
      } catch (validationError) {
        console.error('❌ Production database validation failed:', validationError)
        throw new Error(`Production database validation failed: ${validationError instanceof Error ? validationError.message : 'Unknown error'}`)
      }
    }
    
    return { prisma, isMock: false }
  } catch (error) {
    console.error('❌ Database connection failed:', error)
    
    // In production, we should fail fast if database is not available
    if (process.env.NODE_ENV === 'production') {
      console.error('Production database connection failed. Check your DATABASE_URL and database status.')
      console.error('Error details:', error)
      
      // Provide more specific error messages
      let errorMessage = 'Database connection failed in production'
      if (error instanceof Error) {
        if (error.message.includes('ECONNREFUSED')) {
          errorMessage = 'Database server is not accessible. Check if the database is running and accessible from Vercel.'
        } else if (error.message.includes('ENOTFOUND')) {
          errorMessage = 'Database host not found. Check your DATABASE_URL hostname.'
        } else if (error.message.includes('authentication failed')) {
          errorMessage = 'Database authentication failed. Check your username and password in DATABASE_URL.'
        } else if (error.message.includes('database') && error.message.includes('does not exist')) {
          errorMessage = 'Database does not exist. Check your database name in DATABASE_URL.'
        } else {
          errorMessage = `Database connection failed: ${error.message}`
        }
      }
      
      throw new Error(errorMessage)
    }
    
    // In development, fall back to mock data
    console.warn('⚠️  Falling back to mock data mode for development')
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
    
    // In production, don't fall back to mock data
    if (process.env.NODE_ENV === 'production') {
      throw error
    }
    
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

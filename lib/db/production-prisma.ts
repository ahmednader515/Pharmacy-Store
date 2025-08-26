import { PrismaClient } from '@prisma/client'

/**
 * Production Prisma Client with proper engine configuration
 * This ensures the correct engine binaries are used in production
 */

// Create Prisma client with production-specific settings
const productionPrisma = new PrismaClient({
  log: ['error'],
  // Ensure proper error handling in production
  errorFormat: 'minimal',
})

// Test the connection and engine availability
export async function testProductionPrisma() {
  try {
    console.log('🧪 Testing production Prisma client...')
    
    // Test basic connectivity
    await productionPrisma.$queryRaw`SELECT 1`
    console.log('✅ Production Prisma basic connection successful')
    
    // Test engine availability
    const result = await productionPrisma.$queryRaw`SELECT current_database(), version()`
    console.log('✅ Production Prisma engine working:', result)
    
    return { success: true, client: productionPrisma }
  } catch (error) {
    console.error('❌ Production Prisma test failed:', error)
    return { success: false, error, client: null }
  }
}

export { productionPrisma }

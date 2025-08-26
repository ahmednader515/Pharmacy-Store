/**
 * Production Prisma Configuration
 * This ensures proper engine binary handling in Vercel deployment
 */

const { PrismaClient } = require('@prisma/client')

// Production Prisma client with proper error handling
const prisma = new PrismaClient({
  log: ['error'],
  // Ensure proper engine path in production
  __internal: {
    engine: {
      binaryPath: process.env.NODE_ENV === 'production' 
        ? './node_modules/.prisma/client' 
        : undefined
    }
  }
})

// Handle connection errors gracefully
prisma.$connect()
  .then(() => {
    console.log('✅ Production Prisma client connected successfully')
  })
  .catch((error) => {
    console.error('❌ Production Prisma client connection failed:', error)
    // Don't throw in production, let the app handle it gracefully
  })

module.exports = { prisma }

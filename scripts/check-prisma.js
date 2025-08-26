#!/usr/bin/env node

/**
 * Check Prisma setup before building
 * This ensures all necessary Prisma components are available
 */

const fs = require('fs')
const path = require('path')

console.log('🔍 Checking Prisma setup...')

// Check if Prisma client directory exists
const prismaClientPath = path.join(process.cwd(), 'node_modules', '.prisma', 'client')
if (!fs.existsSync(prismaClientPath)) {
  console.error('❌ Prisma client directory not found')
  console.error('Run: npm run db:generate')
  process.exit(1)
}

// Check if generated client files exist
const clientFiles = ['index.js', 'index.d.ts', 'schema.prisma']
for (const file of clientFiles) {
  const filePath = path.join(prismaClientPath, file)
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Prisma client file not found: ${file}`)
    console.error('Run: npm run db:generate')
    process.exit(1)
  }
}

// Check for engine binaries
const engineFiles = fs.readdirSync(prismaClientPath).filter(file => file.startsWith('libquery_engine-'))
if (engineFiles.length === 0) {
  console.warn('⚠️  No Prisma engine binaries found')
  console.warn('This might cause issues in production')
} else {
  console.log(`✅ Found ${engineFiles.length} Prisma engine binaries`)
  engineFiles.forEach(file => console.log(`  - ${file}`))
}

console.log('✅ Prisma setup verified successfully')
console.log('✅ Ready to build')

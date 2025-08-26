/**
 * Prisma Engines Configuration for Production
 * This ensures proper engine binary handling in Vercel deployment
 */

module.exports = {
  // Force download of all necessary engine binaries
  binaryTargets: [
    'native',
    'rhel-openssl-3.0.x',
    'linux-musl',
    'debian-openssl-1.1.x',
    'debian-openssl-3.0.x'
  ],
  
  // Ensure engines are downloaded during build
  forceDownload: true,
  
  // Custom engine path for production
  enginePath: process.env.NODE_ENV === 'production' 
    ? './node_modules/.prisma/client' 
    : undefined
}

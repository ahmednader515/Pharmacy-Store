/**
 * Prisma Engines Configuration for Production
 * This ensures proper engine binary handling in Vercel deployment
 */

module.exports = {
  // Ensure all necessary engine binaries are included
  binaryTargets: [
    'native',
    'rhel-openssl-3.0.x',
    'linux-musl',
    'debian-openssl-1.1.x',
    'debian-openssl-3.0.x'
  ],
  
  // Force engine download for all targets
  forceDownload: process.env.NODE_ENV === 'production',
  
  // Custom engine path for production
  enginePath: process.env.NODE_ENV === 'production' 
    ? './node_modules/.prisma/client' 
    : undefined
}

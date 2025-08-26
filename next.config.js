const nextConfig = {
  /* config options here */

  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'utfs.io',
        port: '',
      },
    ],
  },
  
  // ESLint configuration
  eslint: {
    // Only run ESLint on these directories during build
    dirs: ['app', 'components', 'lib', 'hooks'],
    // Don't fail the build on ESLint errors in production
    ignoreDuringBuilds: false,
  },
  
  // TypeScript configuration
  typescript: {
    // Don't fail the build on TypeScript errors in production
    ignoreBuildErrors: false,
  },
  
  // Performance optimizations
  experimental: {
    optimizePackageImports: ['@prisma/client'],
  },
  

  
  // Enable compression
  compress: true,
  
  // Optimize for faster navigation
  poweredByHeader: false,
  
  // Handle database connection issues gracefully
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'origin-when-cross-origin',
          },
        ],
      },
    ]
  },
  
  // Exclude [locale] directory from build
  webpack: (config, { dev, isServer }) => {
    // Add error handling for production builds
    if (!dev && isServer) {
      config.optimization = {
        ...config.optimization,
        minimize: true,
      }
    }
    
    return config
  },
  

}

module.exports = nextConfig

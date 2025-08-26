#!/usr/bin/env node

/**
 * Production Environment Validation Script
 * This script validates that all required environment variables are set
 * for production deployment on Vercel.
 */

const requiredEnvVars = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL'
];

const optionalEnvVars = [
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'UPLOADTHING_SECRET',
  'UPLOADTHING_APP_ID',
  'RESEND_API_KEY'
];

function validateEnvironment() {
  console.log('🔍 Validating production environment...');
  
  const missing = [];
  const warnings = [];
  
  // Check required environment variables
  requiredEnvVars.forEach(envVar => {
    if (!process.env[envVar]) {
      missing.push(envVar);
    } else {
      console.log(`✅ ${envVar}: Set`);
    }
  });
  
  // Check optional environment variables
  optionalEnvVars.forEach(envVar => {
    if (!process.env[envVar]) {
      warnings.push(envVar);
    } else {
      console.log(`✅ ${envVar}: Set`);
    }
  });
  
  // Report results
  if (missing.length > 0) {
    console.error('\n❌ Missing required environment variables:');
    missing.forEach(envVar => {
      console.error(`   - ${envVar}`);
    });
    console.error('\nPlease set these environment variables in your Vercel dashboard.');
    process.exit(1);
  }
  
  if (warnings.length > 0) {
    console.log('\n⚠️  Optional environment variables not set:');
    warnings.forEach(envVar => {
      console.log(`   - ${envVar}`);
    });
    console.log('\nThese are optional but recommended for full functionality.');
  }
  
  // Validate DATABASE_URL format
  if (process.env.DATABASE_URL) {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl.startsWith('postgresql://')) {
      console.warn('⚠️  DATABASE_URL should start with "postgresql://"');
    }
  }
  
  // Validate NEXTAUTH_URL format
  if (process.env.NEXTAUTH_URL) {
    const authUrl = process.env.NEXTAUTH_URL;
    if (!authUrl.startsWith('https://')) {
      console.warn('⚠️  NEXTAUTH_URL should use HTTPS in production');
    }
  }
  
  console.log('\n✅ Production environment validation passed!');
  console.log('🚀 Ready for deployment');
}

// Run validation
validateEnvironment();

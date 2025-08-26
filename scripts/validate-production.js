#!/usr/bin/env node

/**
 * Production Environment Validation Script
 * Run this script to validate your production environment variables
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Validating production environment...\n');

// Check if running in production
const isProduction = process.env.NODE_ENV === 'production';
console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
console.log(`Is Production: ${isProduction}`);

// Check for Vercel-specific environment variables
const vercelVars = {
  VERCEL: process.env.VERCEL,
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
};

console.log('\n📋 Vercel Environment Variables:');
Object.entries(vercelVars).forEach(([key, value]) => {
  console.log(`  ${key}: ${value || 'NOT SET'}`);
});

// Check critical environment variables
const criticalVars = [
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'DATABASE_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'UPLOADTHING_SECRET',
  'UPLOADTHING_APP_ID',
  'RESEND_API_KEY'
];

console.log('\n🔑 Critical Environment Variables:');
const missingVars = [];

criticalVars.forEach(varName => {
  const value = process.env[varName];
  const status = value ? '✅ SET' : '❌ MISSING';
  const preview = value ? `${value.substring(0, 20)}...` : 'NOT SET';
  
  console.log(`  ${varName}: ${status} - ${preview}`);
  
  if (!value) {
    missingVars.push(varName);
  }
});

// Check package.json scripts
console.log('\n📦 Package.json Scripts:');
try {
  const packageJson = JSON.parse(fs.readFileSync('package.json', 'utf8'));
  const scripts = packageJson.scripts || {};
  
  Object.entries(scripts).forEach(([name, script]) => {
    console.log(`  ${name}: ${script}`);
  });
} catch (error) {
  console.log('  ❌ Could not read package.json');
}

// Check Next.js configuration
console.log('\n⚙️  Next.js Configuration:');
try {
  const nextConfig = require('../next.config.js');
  console.log('  ✅ next.config.js loaded successfully');
  
  if (nextConfig.experimental) {
    console.log('  Experimental features:', Object.keys(nextConfig.experimental));
  }
} catch (error) {
  console.log('  ❌ Could not load next.config.js:', error.message);
}

// Check Prisma setup
console.log('\n🗄️  Prisma Setup:');
try {
  const prismaSchema = fs.existsSync('prisma/schema.prisma');
  const prismaClient = fs.existsSync('node_modules/.prisma');
  
  console.log(`  Schema file: ${prismaSchema ? '✅ EXISTS' : '❌ MISSING'}`);
  console.log(`  Generated client: ${prismaClient ? '✅ EXISTS' : '❌ MISSING'}`);
  
  if (prismaClient) {
    const clientFiles = fs.readdirSync('node_modules/.prisma');
    console.log(`  Client files: ${clientFiles.join(', ')}`);
  }
} catch (error) {
  console.log('  ❌ Could not check Prisma setup:', error.message);
}

// Summary
console.log('\n📊 Summary:');
console.log(`  Total critical variables: ${criticalVars.length}`);
console.log(`  Missing variables: ${missingVars.length}`);
console.log(`  Environment: ${isProduction ? 'Production' : 'Development'}`);

if (missingVars.length > 0) {
  console.log('\n⚠️  Missing critical environment variables:');
  missingVars.forEach(varName => {
    console.log(`  - ${varName}`);
  });
  console.log('\n💡 Make sure to set these variables in your Vercel dashboard!');
} else {
  console.log('\n✅ All critical environment variables are set!');
}

if (isProduction) {
  console.log('\n🚀 Production environment validation complete!');
} else {
  console.log('\n🔧 Development environment validation complete!');
}

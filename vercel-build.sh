#!/bin/bash

# Vercel build script for Next.js TypeScript project
echo "Starting Vercel build process..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Generate Prisma client with proper engine binaries
echo "Generating Prisma client..."
npx prisma generate

# Verify Prisma client generation
echo "Verifying Prisma client..."
if [ -d "node_modules/.prisma/client" ]; then
    echo "✅ Prisma client generated successfully"
    ls -la node_modules/.prisma/client/
    
    # Check for engine binaries
    engineFiles=$(find node_modules/.prisma/client -name "libquery_engine-*" | wc -l)
    echo "Found $engineFiles Prisma engine binaries"
else
    echo "❌ Prisma client generation failed"
    exit 1
fi

# Build the application
echo "Building Next.js application..."
npm run build

echo "Build completed successfully!"

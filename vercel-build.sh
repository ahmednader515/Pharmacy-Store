#!/bin/bash

# Vercel build script for Next.js TypeScript project
echo "Starting Vercel build process..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Generate Prisma client
echo "Generating Prisma client..."
npx prisma generate

# Verify Prisma client generation
if [ -d "node_modules/.prisma" ]; then
    echo "✅ Prisma client generated successfully"
    ls -la node_modules/.prisma/
else
    echo "❌ Prisma client generation failed"
    exit 1
fi

# Build the application
echo "Building Next.js application..."
npm run build

# Verify build output
if [ -d ".next" ]; then
    echo "✅ Next.js build completed successfully"
    echo "Build output size:"
    du -sh .next
else
    echo "❌ Next.js build failed"
    exit 1
fi

echo "Build completed successfully!"

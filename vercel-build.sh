#!/bin/bash

# Vercel build script for Next.js TypeScript project
echo "Starting Vercel build process..."

# Install dependencies
echo "Installing dependencies..."
npm install

# Generate Prisma client
echo "Generating Prisma client..."
npx prisma generate

# Build the application
echo "Building Next.js application..."
npm run build

echo "Build completed successfully!"

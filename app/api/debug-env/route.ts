import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase, checkPrismaStatus } from '@/lib/db'
import { validateCriticalEnvVars } from '@/lib/env-loader'

export async function GET(request: NextRequest) {
  try {
    // Get environment variable status
    const envValidation = validateCriticalEnvVars()
    
    // Test database connection
    const connection = await connectToDatabase()
    
    // Get Prisma client status
    const prismaStatus = checkPrismaStatus()
    
    // Get request headers for debugging
    const headers = Object.fromEntries(request.headers.entries())
    
    const debugInfo = {
      timestamp: new Date().toISOString(),
      environment: {
        NODE_ENV: process.env.NODE_ENV,
        VERCEL_ENV: process.env.VERCEL_ENV,
        VERCEL_URL: process.env.VERCEL_URL,
      },
      criticalEnvVars: {
        DATABASE_URL: {
          exists: !!process.env.DATABASE_URL,
          length: process.env.DATABASE_URL?.length || 0,
          startsWithPostgres: process.env.DATABASE_URL?.startsWith('postgresql://') || false,
        },
        NEXTAUTH_SECRET: {
          exists: !!process.env.NEXTAUTH_SECRET,
          length: process.env.NEXTAUTH_SECRET?.length || 0,
        },
        NEXTAUTH_URL: {
          exists: !!process.env.NEXTAUTH_URL,
          value: process.env.NEXTAUTH_URL || null,
        },
      },
      envValidation,
      databaseConnection: {
        isMock: connection.isMock,
        hasPrisma: !!connection.prisma,
        connectionMode: connection.isMock ? 'Mock' : 'Real Database',
        connectionStatus: connection.isMock ? 'Using Mock Data' : 'Connected to Database',
      },
      prismaStatus,
      system: {
        platform: process.platform,
        arch: process.arch,
        nodeVersion: process.version,
        cwd: process.cwd(),
      },
      request: {
        url: request.url,
        method: request.method,
        headers: Object.keys(headers),
      },
      troubleshooting: {
        isProductionIssue: process.env.NODE_ENV === 'production' && connection.isMock,
        missingDatabaseUrl: !process.env.DATABASE_URL,
        databaseConnectionSuccessful: process.env.DATABASE_URL && !connection.isMock,
      }
    }
    
    return NextResponse.json(debugInfo)
  } catch (error) {
    console.error('Error in debug-env API:', error)
    return NextResponse.json(
      { 
        error: 'Failed to get debug info',
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV,
        hasDatabaseUrl: !!process.env.DATABASE_URL,
      },
      { status: 500 }
    )
  }
}

import { NextRequest, NextResponse } from 'next/server'
import { connectToDatabase } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Testing user registration functionality...')
    
    // Test database connection
    const connection = await connectToDatabase()
    console.log('🔌 Database connection result:', {
      isMock: connection.isMock,
      hasPrisma: !!connection.prisma,
      environment: process.env.NODE_ENV
    })
    
    if (connection.isMock) {
      return NextResponse.json({
        error: 'Database connection is in mock mode',
        details: 'This means the DATABASE_URL is not set or the connection failed'
      })
    }
    
    if (!connection.prisma) {
      return NextResponse.json({
        error: 'No Prisma client available',
        details: 'Database connection failed'
      })
    }
    
    // Test if we can read from the user table
    try {
      const userCount = await connection.prisma.user.count()
      console.log('✅ User table read successful, count:', userCount)
      
      // Test if we can write to the user table (create a test user)
      const testUser = await connection.prisma.user.create({
        data: {
          name: 'Test User',
          phone: '+201234567890',
          password: 'test123',
          role: 'User'
        }
      })
      console.log('✅ User table write successful, created user:', testUser.id)
      
      // Clean up - delete the test user
      await connection.prisma.user.delete({
        where: { id: testUser.id }
      })
      console.log('✅ Test user cleaned up successfully')
      
      return NextResponse.json({
        success: true,
        message: 'User registration functionality is working correctly',
        tests: {
          databaseConnection: '✅ Working',
          userTableRead: '✅ Working',
          userTableWrite: '✅ Working',
          userTableDelete: '✅ Working'
        },
        userCount,
        environment: process.env.NODE_ENV,
        hasDatabaseUrl: !!process.env.DATABASE_URL
      })
      
    } catch (dbError) {
      console.error('❌ Database operation failed:', dbError)
      return NextResponse.json({
        error: 'Database operation failed',
        details: dbError instanceof Error ? dbError.message : 'Unknown error',
        tests: {
          databaseConnection: '✅ Working',
          userTableRead: '❌ Failed',
          userTableWrite: '❌ Failed',
          userTableDelete: '❌ Failed'
        }
      }, { status: 500 })
    }
    
  } catch (error) {
    console.error('❌ Test failed:', error)
    return NextResponse.json({
      error: 'Test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}

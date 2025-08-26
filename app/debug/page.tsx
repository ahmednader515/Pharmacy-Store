import { connectToDatabase, checkPrismaStatus } from '@/lib/db'

export default async function DebugPage() {
  const connection = await connectToDatabase()
  const prismaStatus = checkPrismaStatus()
  
  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Debug Information</h1>
      
      <div className="grid gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Environment Variables</h2>
          <div className="space-y-2">
            <div><strong>NODE_ENV:</strong> {process.env.NODE_ENV}</div>
            <div><strong>VERCEL_ENV:</strong> {process.env.VERCEL_ENV || 'Not set'}</div>
            <div><strong>VERCEL_URL:</strong> {process.env.VERCEL_URL || 'Not set'}</div>
            <div><strong>DATABASE_URL exists:</strong> {process.env.DATABASE_URL ? 'Yes' : 'No'}</div>
            <div><strong>DATABASE_URL length:</strong> {process.env.DATABASE_URL?.length || 0}</div>
            <div><strong>NEXTAUTH_SECRET exists:</strong> {process.env.NEXTAUTH_SECRET ? 'Yes' : 'No'}</div>
            <div><strong>NEXTAUTH_URL:</strong> {process.env.NEXTAUTH_URL || 'Not set'}</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Database Connection</h2>
          <div className="space-y-2">
            <div><strong>Connection Mode:</strong> {connection.isMock ? 'Mock' : 'Real Database'}</div>
            <div><strong>Prisma Client:</strong> {connection.prisma ? 'Available' : 'Not Available'}</div>
            <div><strong>Mock Data Fallback:</strong> {connection.isMock ? 'Active' : 'Inactive'}</div>
            <div><strong>Connection Status:</strong> {connection.isMock ? '⚠️ Using Mock Data' : '✅ Connected to Database'}</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Prisma Client Status</h2>
          <div className="space-y-2">
            <div><strong>Has Prisma Client:</strong> {prismaStatus.hasPrismaClient ? '✅ Yes' : '❌ No'}</div>
            <div><strong>Client Type:</strong> {prismaStatus.prismaClientType}</div>
            <div><strong>Has $queryRaw:</strong> {prismaStatus.hasQueryRaw ? '✅ Yes' : '❌ No'}</div>
            <div><strong>Has $connect:</strong> {prismaStatus.hasConnect ? '✅ Yes' : '❌ No'}</div>
            <div><strong>Has $disconnect:</strong> {prismaStatus.hasDisconnect ? '✅ Yes' : '❌ No'}</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">System Information</h2>
          <div className="space-y-2">
            <div><strong>Platform:</strong> {process.platform}</div>
            <div><strong>Architecture:</strong> {process.arch}</div>
            <div><strong>Node Version:</strong> {process.version}</div>
            <div><strong>Current Working Directory:</strong> {process.cwd()}</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-semibold mb-4">Troubleshooting</h2>
          <div className="space-y-4">
            {connection.isMock && process.env.NODE_ENV === 'production' && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                <strong>⚠️ Production Issue Detected:</strong>
                <ul className="mt-2 list-disc list-inside">
                  <li>Your app is running in production mode but using mock data</li>
                  <li>This means the DATABASE_URL environment variable is not set or invalid</li>
                  <li>Check your Vercel environment variables configuration</li>
                  <li>Ensure DATABASE_URL points to a valid PostgreSQL database</li>
                </ul>
              </div>
            )}
            
            {!process.env.DATABASE_URL && (
              <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
                <strong>⚠️ Missing DATABASE_URL:</strong>
                <ul className="mt-2 list-disc list-inside">
                  <li>DATABASE_URL environment variable is not set</li>
                  <li>In production, this will cause the app to fail</li>
                  <li>In development, the app will use mock data</li>
                </ul>
              </div>
            )}
            
            {process.env.DATABASE_URL && !connection.isMock && (
              <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
                <strong>✅ Database Connection Successful:</strong>
                <ul className="mt-2 list-disc list-inside">
                  <li>Your app is connected to a real database</li>
                  <li>All features should work normally</li>
                  <li>User registration and other functions are available</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

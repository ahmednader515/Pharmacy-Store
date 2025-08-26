import { readFileSync } from 'fs'
import { join } from 'path'

/**
 * Custom environment variable loader that forces loading from .env file
 * This bypasses Next.js environment variable priority system
 */
export function loadEnvFromFile() {
  try {
    const envPath = join(process.cwd(), '.env')
    const envContent = readFileSync(envPath, 'utf-8')
    
    console.log('🔧 Loading environment variables from .env file...')
    console.log('📁 Environment file path:', envPath)
    
    // Parse .env file content
    const envVars: Record<string, string> = {}
    
    envContent.split('\n').forEach(line => {
      const trimmedLine = line.trim()
      
      // Skip empty lines and comments
      if (!trimmedLine || trimmedLine.startsWith('#')) {
        return
      }
      
      // Parse KEY=value format
      const equalIndex = trimmedLine.indexOf('=')
      if (equalIndex > 0) {
        const key = trimmedLine.substring(0, equalIndex).trim()
        const value = trimmedLine.substring(equalIndex + 1).trim()
        
        // Remove quotes if present
        const cleanValue = value.replace(/^["']|["']$/g, '')
        
        // Set environment variable if not already set
        if (!process.env[key]) {
          process.env[key] = cleanValue
          envVars[key] = cleanValue
          console.log(`✅ Loaded: ${key}=${cleanValue.substring(0, 20)}...`)
        } else {
          console.log(`⚠️  Skipped: ${key} (already set)`)
        }
      }
    })
    
    console.log(`📋 Loaded ${Object.keys(envVars).length} environment variables from .env file`)
    
    // Check for critical environment variables
    const criticalVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']
    const missingVars = criticalVars.filter(key => !process.env[key])
    
    if (missingVars.length > 0) {
      console.warn(`⚠️  Missing critical environment variables: ${missingVars.join(', ')}`)
    } else {
      console.log('✅ All critical environment variables are present')
    }
    
    return envVars
    
  } catch (error) {
    console.warn('⚠️  Could not load .env file:', error)
    
    // In production, check if environment variables are set via other means
    if (process.env.NODE_ENV === 'production') {
      console.log('🔍 Production mode: checking for environment variables from deployment platform...')
      
      const criticalVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']
      const missingVars = criticalVars.filter(key => !process.env[key])
      
      if (missingVars.length > 0) {
        console.error(`❌ Missing critical environment variables in production: ${missingVars.join(', ')}`)
        console.error('Please check your Vercel environment variables configuration')
      } else {
        console.log('✅ All critical environment variables are present in production')
      }
    }
    
    return {}
  }
}

/**
 * Get environment variable with fallback
 */
export function getEnv(key: string, fallback?: string): string | undefined {
  return process.env[key] || fallback
}

/**
 * Check if environment variable exists
 */
export function hasEnv(key: string): boolean {
  return !!process.env[key]
}

/**
 * Validate critical environment variables
 */
export function validateCriticalEnvVars(): { isValid: boolean; missing: string[] } {
  const criticalVars = ['DATABASE_URL', 'NEXTAUTH_SECRET', 'NEXTAUTH_URL']
  const missingVars = criticalVars.filter(key => !process.env[key])
  
  return {
    isValid: missingVars.length === 0,
    missing: missingVars
  }
}

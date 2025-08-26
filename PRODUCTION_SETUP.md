# Production Setup Guide

## Resolving Server Component Render Errors

This guide helps resolve the "Server Components render" error that commonly occurs in production deployments.

## 1. Environment Variables

Ensure these environment variables are properly set in your production environment (Vercel):

```bash
# Required for authentication
NEXTAUTH_SECRET=your-secure-secret-key
NEXTAUTH_URL=https://your-domain.com

# Database (if using PostgreSQL)
DATABASE_URL=postgresql://username:password@host:port/database

# Optional: OAuth providers
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Optional: Payment providers
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
PAYPAL_CLIENT_ID=your-paypal-client-id
PAYPAL_CLIENT_SECRET=your-paypal-client-secret
```

## 2. Database Connection Issues

The most common cause of server component errors is database connection failures:

### If using PostgreSQL:
- Ensure your database is accessible from Vercel's servers
- Check firewall rules and network access
- Verify connection string format
- Test connection with a simple query

### If no database (mock mode):
- The app will automatically fall back to mock data
- No additional configuration needed
- All data will be static from the `lib/data.ts` file

## 3. Vercel Configuration

The project now includes optimized Vercel configuration:

```json
{
  "buildCommand": "npm run vercel-build",
  "installCommand": "npm install",
  "framework": "nextjs",
  "functions": {
    "app/api/**/*.ts": {
      "maxDuration": 30
    }
  }
}
```

## 4. Environment Variable Validation

The app now includes robust error handling:
- Database connection failures won't crash the app
- Fallback to mock data when database is unavailable
- Graceful error boundaries for unexpected issues
- Production environment detection and optimization

## 5. Troubleshooting Steps

1. **Run validation script**: `npm run validate:prod`
2. **Check Vercel logs** for specific error messages
3. **Verify environment variables** are set correctly
4. **Test database connection** if using PostgreSQL
5. **Check build logs** for any compilation errors
6. **Monitor function execution** in Vercel dashboard

## 6. Common Issues and Solutions

### Issue: "Server Components render" error
**Solution**: 
- Check database connection and environment variables
- Run `npm run validate:prod` to check environment
- Verify Prisma client generation

### Issue: Build succeeds but runtime fails
**Solution**: 
- Verify all required environment variables are set
- Check database accessibility
- Review function execution logs

### Issue: Database connection timeout
**Solution**: 
- Check database accessibility and connection pool settings
- Verify firewall rules allow Vercel's IP ranges
- Test connection with a simple query

### Issue: Authentication errors
**Solution**: 
- Ensure NEXTAUTH_SECRET and NEXTAUTH_URL are set correctly
- Verify OAuth provider credentials
- Check callback URLs in OAuth provider settings

### Issue: Prisma Query Engine not found
**Solution**: 
- Ensure `prisma generate` runs during build
- Check Vercel build command includes Prisma generation
- Verify Prisma client is in node_modules

## 7. Monitoring and Debugging

The app now includes:
- Comprehensive error logging
- Fallback UI for errors
- Database connection status monitoring
- Graceful degradation when services fail
- Production environment validation script

## 8. Performance Optimization

- Database queries are cached for 5 minutes
- Mock data fallback prevents crashes
- Error boundaries catch and handle issues gracefully
- Connection pooling for database efficiency
- Production-optimized Next.js configuration

## 9. Security Considerations

- Environment variables are validated at startup
- Database connections are tested before use
- Error messages don't leak sensitive information in production
- Authentication secrets are properly validated
- Production headers are configured for security

## 10. Deployment Checklist

Use the comprehensive deployment checklist in `PRODUCTION_DEPLOYMENT_CHECKLIST.md`:

```bash
# Pre-deployment validation
npm run validate:prod

# Test production build locally
npm run build:prod

# Deploy to Vercel
vercel --prod
```

## 11. Support

If issues persist:
1. Run `npm run validate:prod` to check environment
2. Check Vercel function logs
3. Verify all environment variables
4. Test database connectivity
5. Review build and deployment logs
6. Contact support with specific error details

## 12. Recent Improvements

The project has been updated with:
- Enhanced environment variable loading for production
- Improved database connection error handling
- Production-optimized Next.js configuration
- Comprehensive production validation scripts
- Better Vercel deployment configuration
- Enhanced error logging and debugging

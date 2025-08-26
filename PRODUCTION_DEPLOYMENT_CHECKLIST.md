# Production Deployment Checklist

## Pre-Deployment Checklist

### 1. Environment Variables
- [ ] `NEXTAUTH_SECRET` is set in Vercel dashboard
- [ ] `NEXTAUTH_URL` is set to your production domain
- [ ] `DATABASE_URL` is set (if using database)
- [ ] `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set
- [ ] `UPLOADTHING_SECRET` and `UPLOADTHING_APP_ID` are set
- [ ] `RESEND_API_KEY` is set (if using email)

### 2. Database Setup
- [ ] Database is accessible from Vercel's servers
- [ ] Database connection string is correct
- [ ] Database has necessary tables and data
- [ ] Prisma schema is up to date

### 3. Code Quality
- [ ] All TypeScript errors are resolved
- [ ] All ESLint errors are resolved
- [ ] No console.log statements in production code
- [ ] All imports are correct
- [ ] No hardcoded localhost URLs

### 4. Dependencies
- [ ] All dependencies are in package.json
- [ ] No dev dependencies are used in production
- [ ] Prisma client is properly generated
- [ ] Node.js version is compatible (>=18.0.0)

## Deployment Steps

### 1. Local Testing
```bash
# Test production build locally
npm run build:prod

# Validate production environment
npm run validate:prod

# Test production build
npm run start
```

### 2. Vercel Deployment
```bash
# Deploy to Vercel
vercel --prod

# Or push to main branch if auto-deploy is enabled
git push origin main
```

### 3. Post-Deployment Verification
- [ ] Check Vercel build logs for errors
- [ ] Verify environment variables are loaded
- [ ] Test database connection
- [ ] Test authentication flow
- [ ] Test file uploads
- [ ] Check console for any errors

## Common Production Issues & Solutions

### Issue: "Server Components render" error
**Solution**: 
- Check database connection
- Verify environment variables
- Check Prisma client generation

### Issue: Build succeeds but runtime fails
**Solution**:
- Verify all environment variables are set
- Check database accessibility
- Review function execution logs

### Issue: Prisma Query Engine not found
**Solution**:
- Ensure `prisma generate` runs during build
- Check Vercel build command includes Prisma generation
- Verify Prisma client is in node_modules

### Issue: Environment variables not loading
**Solution**:
- Check Vercel dashboard settings
- Verify variable names match exactly
- Check for typos in variable names

## Monitoring & Debugging

### 1. Vercel Dashboard
- Check Function Logs for runtime errors
- Monitor Function Execution metrics
- Review Build Logs for compilation issues

### 2. Application Logs
- Check browser console for client-side errors
- Review server-side logs in Vercel dashboard
- Monitor database connection status

### 3. Performance Monitoring
- Check Core Web Vitals
- Monitor API response times
- Track database query performance

## Rollback Plan

If deployment fails:
1. Check Vercel dashboard for previous successful deployment
2. Revert to previous deployment
3. Fix issues locally
4. Test thoroughly before redeploying

## Support Resources

- Vercel Documentation: https://vercel.com/docs
- Next.js Documentation: https://nextjs.org/docs
- Prisma Documentation: https://www.prisma.io/docs
- Vercel Support: https://vercel.com/support

## Emergency Contacts

- Vercel Support: Available in dashboard
- Database Provider Support: Check your database provider
- Team Lead: [Your contact information]

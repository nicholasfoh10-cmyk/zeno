# Deployment Guide

## Pre-Deployment Checklist

### Environment Setup

- [ ] Set up production PostgreSQL database
- [ ] Generate secure `NEXTAUTH_SECRET` with `openssl rand -base64 32`
- [ ] Configure Google OAuth credentials (optional)
- [ ] Set up email service (SendGrid, AWS SES, etc.)
- [ ] Configure cloud storage for file uploads (S3, etc.)
- [ ] Set up domain and SSL certificate

### Environment Variables

Create `.env.production` with:

```env
# Database
DATABASE_URL="postgresql://user:password@host:5432/database"

# Auth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="your-very-secure-secret-here"

# OAuth
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

# Email
EMAIL_SERVER_HOST="smtp.sendgrid.net"
EMAIL_SERVER_PORT="587"
EMAIL_SERVER_USER="apikey"
EMAIL_SERVER_PASSWORD="your-sendgrid-api-key"
EMAIL_FROM="noreply@yourdomain.com"

# Environment
NODE_ENV="production"
```

### Database Migration

```bash
# Run migrations
pnpm prisma migrate deploy

# DO NOT seed in production
# Create your first user manually or via admin panel
```

### Security

- [ ] Review all API routes for authorization checks
- [ ] Enable CORS restrictions
- [ ] Set up rate limiting
- [ ] Configure CSP headers
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Review file upload limits
- [ ] Implement proper error handling (no sensitive data in errors)

## Deployment Options

### Option 1: Vercel (Recommended)

1. Push code to GitHub
2. Connect repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Option 2: Docker

```dockerfile
# Dockerfile (create this)
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json pnpm-lock.yaml ./
RUN npm install -g pnpm && pnpm install --frozen-lockfile

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

RUN npx prisma generate
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

Build and run:

```bash
docker build -t landlord-summary .
docker run -p 3000:3000 --env-file .env.production landlord-summary
```

### Option 3: Traditional VPS

```bash
# On server
git clone your-repo
cd landlord-summary
pnpm install
pnpm prisma generate
pnpm prisma migrate deploy
pnpm build
pm2 start "pnpm start" --name landlord-summary
```

## Post-Deployment

### Verification

- [ ] Test user registration/login
- [ ] Create a test screening
- [ ] Test consent flow (email delivery)
- [ ] Upload a test PDF
- [ ] Test mock report
- [ ] Generate and download PDF
- [ ] Check audit logs
- [ ] Test on mobile device
- [ ] Run Playwright tests against production

### Monitoring

Set up monitoring for:
- [ ] Application errors (Sentry, etc.)
- [ ] Database performance
- [ ] API response times
- [ ] File upload success rate
- [ ] Email delivery rate
- [ ] User authentication failures

### Backups

- [ ] Set up automated database backups
- [ ] Test restore procedure
- [ ] Back up uploaded files
- [ ] Document recovery procedures

## Production Considerations

### Performance

```bash
# Enable production optimizations
# next.config.js
module.exports = {
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  reactStrictMode: true,
}
```

### Caching

Consider adding:
- Redis for session storage
- CDN for static assets
- Database query caching

### Scaling

For higher traffic:
- Use connection pooling (PgBouncer)
- Separate API and web servers
- Load balancer
- Read replicas for database

### Compliance

Before production:
- [ ] Legal review of all copy
- [ ] FCRA compliance check
- [ ] Privacy policy
- [ ] Terms of service
- [ ] Cookie consent (if EU)
- [ ] Data retention policy

### Maintenance

Schedule:
- [ ] Weekly dependency updates
- [ ] Monthly security audits
- [ ] Quarterly performance reviews
- [ ] Regular backup testing

## Troubleshooting

### Common Issues

**Database Connection Error**
```bash
# Check connection string
psql $DATABASE_URL

# Verify network access
# Check firewall rules
```

**Build Fails**
```bash
# Clear cache
rm -rf .next
pnpm install
pnpm build
```

**Auth Issues**
```bash
# Verify NEXTAUTH_URL matches your domain
# Check NEXTAUTH_SECRET is set
# Verify OAuth credentials
```

**Email Not Sending**
```bash
# Test SMTP connection
# Check API key validity
# Review email service logs
```

## Rollback Plan

If deployment fails:

1. Keep previous version running
2. Database migrations are forward-only (write down migration)
3. Revert to previous git commit
4. Redeploy
5. Investigate issue in staging

## Support

After deployment, maintain:
- Incident response plan
- Support email/ticketing system
- Documentation for common issues
- User feedback collection

---

**Remember**: Test everything in staging before production!

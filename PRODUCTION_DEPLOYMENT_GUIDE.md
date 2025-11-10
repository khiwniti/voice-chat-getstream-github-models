# Production Deployment Guide

Complete guide for deploying **Vox Chat Assistant** to production environments.

## Table of Contents

1. [Pre-Deployment Checklist](#pre-deployment-checklist)
2. [Environment Setup](#environment-setup)
3. [Build Process](#build-process)
4. [Deployment Platforms](#deployment-platforms)
5. [Security Hardening](#security-hardening)
6. [Performance Optimization](#performance-optimization)
7. [Monitoring & Logging](#monitoring--logging)
8. [Troubleshooting](#troubleshooting)
9. [Rollback Strategy](#rollback-strategy)

---

## Pre-Deployment Checklist

### ✅ Code Preparation

- [ ] All features tested in development environment
- [ ] TypeScript type checking passes: `npm run check`
- [ ] Build completes without errors: `npm run build`
- [ ] Environment variables documented and configured
- [ ] API keys rotated for production use
- [ ] Database schema pushed (if using PostgreSQL): `npm run db:push`
- [ ] Error handling tested for all critical paths
- [ ] Voice features tested in target browsers

### ✅ Security Review

- [ ] GITHUB_TOKEN has minimal required permissions
- [ ] CORS origins restricted to production domains
- [ ] Session secret is strong and unique
- [ ] API rate limits configured appropriately
- [ ] No secrets hardcoded in source code
- [ ] `.env` file added to `.gitignore`
- [ ] Security headers configured (CSP, HSTS, etc.)
- [ ] Input validation on all API endpoints

### ✅ Performance Checks

- [ ] Bundle size optimized (check `dist/public` after build)
- [ ] Images and assets optimized
- [ ] API response times acceptable (<500ms)
- [ ] Voice latency tested (<2s for AI responses)
- [ ] Memory leaks checked (run app for extended period)

---

## Environment Setup

### Required Environment Variables

Create a `.env` file in production with these variables:

```bash
# Server Configuration
NODE_ENV=production
PORT=5000

# GitHub Models API (REQUIRED)
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Database (Optional - currently uses in-memory storage)
DATABASE_URL=postgresql://user:password@host:5432/voxchat

# Session Security
SESSION_SECRET=generate-strong-random-secret-here-minimum-32-chars

# CORS Configuration
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# API Keys (Optional - for external integrations)
API_KEYS=key1,key2,key3

# Monitoring (Optional)
SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
LOG_LEVEL=info
```

### Generating Secure Secrets

```bash
# Generate SESSION_SECRET (Linux/Mac)
openssl rand -base64 32

# Generate SESSION_SECRET (Windows PowerShell)
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Minimum 0 -Maximum 256 }))

# Generate SESSION_SECRET (Node.js)
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

### GitHub Token Setup

1. Go to https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Select scopes:
   - `read:user` - For user information
   - **Do NOT select `repo` or write permissions**
4. Copy token and set as `GITHUB_TOKEN` in `.env`
5. **NEVER commit this token to version control**

---

## Build Process

### 1. Install Dependencies

```bash
# Clean install for production
npm ci

# Or with yarn
yarn install --frozen-lockfile
```

### 2. Build Application

```bash
# Build both client and server
npm run build
```

This creates:
- `dist/public/` - Client-side React app (static files)
- `dist/index.js` - Server-side Express bundle

### 3. Verify Build

```bash
# Check dist directory exists
ls -la dist/
ls -la dist/public/

# Files should include:
# dist/index.js (server bundle)
# dist/public/index.html (client entry)
# dist/public/assets/* (JS/CSS bundles)
```

### 4. Test Production Build Locally

```bash
# Set NODE_ENV to production
NODE_ENV=production PORT=5000 npm start

# Test in browser
curl http://localhost:5000/api/health
```

---

## Deployment Platforms

### Option 1: VPS Deployment (DigitalOcean, AWS EC2, Linode)

#### Prerequisites
- Ubuntu 22.04 LTS or similar
- Node.js 20+ installed
- PM2 process manager
- Nginx as reverse proxy
- SSL certificate (Let's Encrypt)

#### Step 1: Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 20.x
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx

# Install Certbot for SSL
sudo apt install -y certbot python3-certbot-nginx
```

#### Step 2: Deploy Application

```bash
# Create app directory
sudo mkdir -p /var/www/voxchat
sudo chown $USER:$USER /var/www/voxchat
cd /var/www/voxchat

# Clone or upload your code
git clone <your-repo-url> .

# Install dependencies
npm ci

# Create .env file
nano .env
# (Add all environment variables)

# Build application
npm run build

# Start with PM2
pm2 start dist/index.js --name voxchat

# Save PM2 process list
pm2 save

# Setup PM2 startup script
pm2 startup
# (Run the command it outputs)
```

#### Step 3: Nginx Configuration

```bash
# Create Nginx config
sudo nano /etc/nginx/sites-available/voxchat
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Rate limiting
    limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=general_limit:10m rate=30r/s;

    location / {
        limit_req zone=general_limit burst=20 nodelay;
        
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Timeout settings for AI responses
        proxy_read_timeout 60s;
        proxy_connect_timeout 60s;
    }

    location /api {
        limit_req zone=api_limit burst=10 nodelay;
        
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # Longer timeout for AI API
        proxy_read_timeout 90s;
        proxy_connect_timeout 30s;
    }

    # Security headers
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
}
```

Enable the site:

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/voxchat /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

#### Step 4: SSL Certificate

```bash
# Obtain SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is configured automatically
# Test renewal
sudo certbot renew --dry-run
```

#### Step 5: Firewall Setup

```bash
# Setup UFW firewall
sudo ufw allow 22/tcp   # SSH
sudo ufw allow 80/tcp   # HTTP
sudo ufw allow 443/tcp  # HTTPS
sudo ufw enable
```

### Option 2: Docker Deployment

#### Dockerfile

Create `Dockerfile` in project root:

```dockerfile
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./
COPY vite.config.ts ./

# Install dependencies
RUN npm ci

# Copy source code
COPY client ./client
COPY server ./server
COPY shared ./shared

# Build application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --only=production

# Copy built files from builder
COPY --from=builder /app/dist ./dist

# Expose port
EXPOSE 5000

# Set environment
ENV NODE_ENV=production

# Start application
CMD ["node", "dist/index.js"]
```

#### docker-compose.yml

```yaml
version: '3.8'

services:
  voxchat:
    build: .
    ports:
      - "5000:5000"
    env_file:
      - .env
    restart: unless-stopped
    healthcheck:
      test: ["CMD", "wget", "--quiet", "--tries=1", "--spider", "http://localhost:5000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
    volumes:
      - ./logs:/app/logs

  # Optional: PostgreSQL database
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: voxchat
      POSTGRES_USER: voxchat
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

volumes:
  postgres_data:
```

#### Deploy with Docker

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f voxchat

# Stop
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

### Option 3: Platform-as-a-Service (Heroku, Railway, Render)

#### Heroku

```bash
# Login to Heroku
heroku login

# Create app
heroku create voxchat-prod

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set GITHUB_TOKEN=ghp_xxxxx
heroku config:set SESSION_SECRET=xxxxx

# Deploy
git push heroku main

# Scale dynos
heroku ps:scale web=1

# View logs
heroku logs --tail
```

#### Railway

1. Connect GitHub repository at https://railway.app
2. Add environment variables in dashboard
3. Deploy automatically on push to main branch

#### Render

1. Create new Web Service at https://render.com
2. Connect repository
3. Build Command: `npm run build`
4. Start Command: `npm start`
5. Add environment variables in dashboard

### Option 4: Serverless (Vercel, Netlify)

**⚠️ Note:** This app uses Express with in-memory storage, which is not ideal for serverless. Consider these alternatives:

- Use Vercel/Netlify for frontend only
- Deploy API separately to a stateful platform
- Implement database persistence instead of in-memory storage

---

## Security Hardening

### 1. Environment Variables Protection

```bash
# Never commit .env
echo ".env" >> .gitignore
echo ".env.production" >> .gitignore
echo ".env.local" >> .gitignore

# Use secrets management in production
# AWS: AWS Secrets Manager
# Azure: Azure Key Vault
# GCP: Secret Manager
```

### 2. Update CORS Configuration

In `.env`:

```bash
# Production domains only
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 3. Enable HTTPS Only

Nginx configuration automatically handles this when SSL is configured.

### 4. Rate Limiting

The app includes built-in rate limiting (100 requests per 15 minutes).

Adjust in `server/auth.ts` if needed:

```typescript
app.use(rateLimit(100, 15 * 60 * 1000)); // Adjust these values
```

### 5. Database Security (if using PostgreSQL)

```bash
# Use strong passwords
# Restrict database access to app server IP only
# Enable SSL connections
# Regular backups

# Connection string with SSL
DATABASE_URL=postgresql://user:pass@host:5432/db?sslmode=require
```

### 6. Session Security

```bash
# Strong session secret (32+ characters)
SESSION_SECRET=use-openssl-rand-base64-32-to-generate

# In production, sessions should persist to database
# Update server/auth.ts to use connect-pg-simple instead of MemoryStore
```

### 7. Content Security Policy

Already configured in `server/security.ts`. Adjust if needed:

```typescript
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
  // Add your trusted domains
  "connect-src 'self' https://models.inference.ai.azure.com",
];
```

---

## Performance Optimization

### 1. Enable Compression

Add to `server/index.ts`:

```typescript
import compression from 'compression';
app.use(compression());
```

Install:
```bash
npm install compression
npm install --save-dev @types/compression
```

### 2. Caching Strategy

Nginx caching configuration:

```nginx
# Add to Nginx server block
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

### 3. Database Connection Pooling

If using PostgreSQL, configure connection pool:

```typescript
// server/db.ts
import { Pool } from '@neondatabase/serverless';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20, // Maximum connections
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

### 4. PM2 Cluster Mode

For multi-core servers:

```bash
# Start with cluster mode
pm2 start dist/index.js -i max --name voxchat

# Or specific number of instances
pm2 start dist/index.js -i 4 --name voxchat
```

**⚠️ Warning:** Cluster mode requires session persistence to database (not in-memory).

### 5. CDN for Static Assets

Consider using a CDN for `dist/public/assets/*`:

- Cloudflare
- AWS CloudFront
- Vercel Edge Network

---

## Monitoring & Logging

### 1. Built-in Monitoring Endpoints

The app includes monitoring endpoints:

```bash
# Health check
curl https://yourdomain.com/api/health

# Metrics
curl https://yourdomain.com/api/metrics

# Performance summary
curl https://yourdomain.com/api/metrics/summary/performance

# Specific metrics
curl https://yourdomain.com/api/metrics/voice
curl https://yourdomain.com/api/metrics/errors
```

### 2. PM2 Monitoring

```bash
# View status
pm2 status

# Monitor in real-time
pm2 monit

# View logs
pm2 logs voxchat

# View specific log
pm2 logs voxchat --lines 100
```

### 3. Log Rotation

```bash
# Install PM2 log rotate
pm2 install pm2-logrotate

# Configure
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

### 4. External Monitoring Services

#### Sentry (Error Tracking)

```bash
npm install @sentry/node
```

Add to `server/index.ts`:

```typescript
import * as Sentry from '@sentry/node';

if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 0.1,
  });
}
```

#### Uptime Monitoring

Free services:
- UptimeRobot (https://uptimerobot.com)
- Better Uptime (https://betteruptime.com)
- Freshping (https://www.freshworks.com/website-monitoring)

Configure to ping: `https://yourdomain.com/api/health`

### 5. Custom Logging

Consider structured logging:

```bash
npm install winston
```

```typescript
import winston from 'winston';

const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' }),
  ],
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: winston.format.simple(),
  }));
}
```

---

## Troubleshooting

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change port
PORT=3000 npm start
```

### Build Failures

```bash
# Clear build cache
rm -rf dist/
rm -rf node_modules/.vite/

# Reinstall dependencies
rm -rf node_modules/
npm ci

# Rebuild
npm run build
```

### Memory Issues

```bash
# Increase Node.js memory limit
NODE_OPTIONS="--max-old-space-size=4096" npm start

# Or in PM2
pm2 start dist/index.js --name voxchat --node-args="--max-old-space-size=4096"
```

### GitHub API Rate Limits

```bash
# Check rate limit status
curl -H "Authorization: token $GITHUB_TOKEN" \
  https://api.github.com/rate_limit
```

### Voice Features Not Working

1. Check browser compatibility (Chrome/Edge recommended)
2. Ensure HTTPS is enabled (required for Web Speech API)
3. Verify microphone permissions granted
4. Check console for speech synthesis errors

### Database Connection Issues

```bash
# Test connection
psql $DATABASE_URL

# Check connection string format
# postgresql://username:password@host:port/database?sslmode=require
```

### 500 Internal Server Errors

```bash
# Check logs
pm2 logs voxchat --lines 50

# Check GitHub token
curl -H "Authorization: token $GITHUB_TOKEN" \
  https://models.inference.ai.azure.com/chat/completions

# Verify environment variables
pm2 env voxchat
```

---

## Rollback Strategy

### 1. Quick Rollback with PM2

```bash
# Save current version
pm2 save --force

# After deployment, if issues occur:
pm2 resurrect

# Or manually restart previous version
cd /var/www/voxchat
git checkout <previous-commit-hash>
npm ci
npm run build
pm2 restart voxchat
```

### 2. Blue-Green Deployment

Run two instances:

```bash
# Start new version on different port
PORT=5001 pm2 start dist/index.js --name voxchat-new

# Test thoroughly
curl http://localhost:5001/api/health

# Update Nginx to point to new instance
sudo nano /etc/nginx/sites-available/voxchat
# Change proxy_pass to http://localhost:5001

sudo nginx -t
sudo systemctl reload nginx

# Stop old instance
pm2 stop voxchat
pm2 delete voxchat

# Rename new instance
pm2 restart voxchat-new --name voxchat
```

### 3. Database Migrations

Always backup before migrations:

```bash
# Backup PostgreSQL
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d-%H%M%S).sql

# Run migration
npm run db:push

# If issues, restore
psql $DATABASE_URL < backup-<timestamp>.sql
```

### 4. Git-Based Rollback

```bash
# Tag releases
git tag -a v1.0.0 -m "Production release v1.0.0"
git push origin v1.0.0

# Rollback to previous tag
git checkout v1.0.0
npm ci
npm run build
pm2 restart voxchat
```

---

## Production Checklist

### Before Going Live

- [ ] SSL certificate installed and auto-renewal configured
- [ ] CORS restricted to production domains
- [ ] All environment variables set correctly
- [ ] GitHub token has minimal permissions
- [ ] Session secret is strong and unique
- [ ] Database backups configured (if using PostgreSQL)
- [ ] Monitoring and alerting set up
- [ ] Log rotation configured
- [ ] Firewall rules configured
- [ ] Rate limiting tested
- [ ] Error handling tested
- [ ] Load testing completed
- [ ] Voice features tested in target browsers
- [ ] Rollback procedure documented and tested

### After Deployment

- [ ] Verify health check responds: `/api/health`
- [ ] Test core functionality (send message, voice input)
- [ ] Monitor logs for errors
- [ ] Check metrics endpoint: `/api/metrics`
- [ ] Verify SSL certificate (A+ rating at ssllabs.com)
- [ ] Test from different geographic locations
- [ ] Monitor resource usage (CPU, memory, disk)
- [ ] Verify backups are running
- [ ] Document any issues or observations

---

## Maintenance

### Regular Tasks

**Daily:**
- Check error logs
- Monitor API metrics
- Verify uptime

**Weekly:**
- Review performance metrics
- Check disk space
- Review security logs
- Test backups

**Monthly:**
- Update dependencies (`npm audit`)
- Review and optimize database (if using)
- Rotate API keys
- Review and update SSL certificates

### Updating Dependencies

```bash
# Check for updates
npm outdated

# Update patch versions only (safest)
npm update

# Update major versions (test thoroughly)
npm install <package>@latest

# Audit security
npm audit
npm audit fix
```

---

## Support & Resources

### Documentation
- `CLAUDE.md` - Project architecture
- `VOICE_FEATURES.md` - Voice implementation details
- `VOICE_TEXT_SEPARATION.md` - Mode separation architecture
- `design_guidelines.md` - UI/UX specifications

### Monitoring Dashboards
- Health: `https://yourdomain.com/api/health`
- Metrics: `https://yourdomain.com/api/metrics`
- Performance: `https://yourdomain.com/api/metrics/summary/performance`

### Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run check            # Type checking

# Production
npm run build            # Build for production
npm start                # Start production server
npm run db:push          # Push schema changes

# PM2
pm2 status               # View all processes
pm2 logs voxchat         # View logs
pm2 restart voxchat      # Restart app
pm2 reload voxchat       # Zero-downtime restart
pm2 stop voxchat         # Stop app
pm2 monit                # Real-time monitoring
```

---

## Conclusion

This guide covers the essential steps for deploying Vox Chat Assistant to production. Choose the deployment platform that best fits your needs:

- **VPS (DigitalOcean, AWS EC2)**: Full control, best for complex requirements
- **Docker**: Containerized, portable, easy to scale
- **PaaS (Heroku, Railway)**: Easiest, managed infrastructure
- **Hybrid**: Frontend on CDN, API on VPS

Remember to:
1. Start with a staging environment
2. Test thoroughly before production
3. Monitor actively after deployment
4. Have a rollback plan ready
5. Keep documentation updated

Good luck with your deployment! 🚀
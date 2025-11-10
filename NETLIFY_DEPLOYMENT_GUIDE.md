# Netlify Deployment Guide - Separate Frontend & Backend

Complete guide for deploying **Vox Chat Assistant** with frontend on Netlify and backend separately.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Option A: Frontend (Netlify) + Backend (Railway)](#option-a-frontend-netlify--backend-railway-recommended)
3. [Option B: Frontend (Netlify) + Backend (Render)](#option-b-frontend-netlify--backend-render)
4. [Option C: Netlify Functions (Full Serverless)](#option-c-netlify-functions-full-serverless)
5. [Testing & Troubleshooting](#testing--troubleshooting)

---

## Architecture Overview

### Separation Strategy

```
┌─────────────────┐         ┌──────────────────┐
│                 │         │                  │
│  Netlify CDN    │────────▶│  Railway/Render  │
│  (Frontend)     │  API    │  (Backend API)   │
│  React + Vite   │  Calls  │  Express Server  │
│                 │         │                  │
└─────────────────┘         └──────────────────┘
```

**Benefits:**
- ✅ Frontend served via global CDN (fast)
- ✅ Backend can maintain state (in-memory storage works)
- ✅ Independent scaling
- ✅ Free tiers available on both platforms

---

## Option A: Frontend (Netlify) + Backend (Railway) [RECOMMENDED]

This is the **easiest and most reliable** approach for your application.

### Step 1: Deploy Backend to Railway

#### 1.1 Prepare Repository

Ensure your code is pushed to GitHub:

```bash
git add .
git commit -m "Prepare for deployment"
git push origin main
```

#### 1.2 Deploy to Railway

1. Go to https://railway.app
2. Click **"Start a New Project"**
3. Select **"Deploy from GitHub repo"**
4. Choose your repository
5. Railway will auto-detect it as a Node.js project

#### 1.3 Configure Railway Environment Variables

In Railway dashboard, go to **Variables** tab and add:

```
NODE_ENV=production
PORT=5000
GITHUB_TOKEN=ghp_your_token_here
SESSION_SECRET=generate-with-openssl-rand-base64-32
ALLOWED_ORIGINS=https://your-app.netlify.app,https://your-custom-domain.com
```

#### 1.4 Configure Railway Build & Start Commands

Railway auto-detects from `package.json`, but verify:

- **Build Command**: `npm run build`
- **Start Command**: `npm start`

#### 1.5 Get Railway Backend URL

After deployment, Railway provides a URL like:
```
https://voxchat-production.up.railway.app
```

**Save this URL** - you'll need it for the frontend.

### Step 2: Deploy Frontend to Netlify

#### 2.1 Create Netlify Configuration

Create `netlify.toml` in project root:

```toml
[build]
  command = "npm run build:client"
  publish = "dist/public"
  
[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/api/*"
  to = "https://voxchat-production.up.railway.app/api/:splat"
  status = 200
  force = true
  
[[redirects]]
  from = "/health"
  to = "https://voxchat-production.up.railway.app/health"
  status = 200
  force = true

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
    Referrer-Policy = "strict-origin-when-cross-origin"

[[headers]]
  for = "/assets/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

**Important**: Replace `https://voxchat-production.up.railway.app` with your actual Railway URL.

#### 2.2 Add Client-Only Build Script

Add to `package.json` scripts:

```json
{
  "scripts": {
    "build:client": "vite build",
    "build:server": "esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist",
    "build": "npm run build:client && npm run build:server"
  }
}
```

#### 2.3 Update API Base URL (Optional)

If you want environment-specific API URLs, create `client/src/lib/api.ts`:

```typescript
// Get API base URL
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '';

// Example usage in queries
export const getMessages = async () => {
  const response = await fetch(`${API_BASE_URL}/api/messages`);
  return response.json();
};
```

Then update `package.json`:

```json
{
  "scripts": {
    "dev": "VITE_API_BASE_URL=http://localhost:5000 concurrently \"yarn dev:backend\" \"vite\" --names \"backend,frontend\" --prefix-colors \"blue,green\"",
    "build:client": "vite build"
  }
}
```

**Note**: With Netlify redirects, you can keep API calls relative (e.g., `/api/messages`).

#### 2.4 Deploy to Netlify

**Option 1: Netlify Dashboard (Easiest)**

1. Go to https://app.netlify.com
2. Click **"Add new site"** → **"Import an existing project"**
3. Connect to GitHub and select your repository
4. Configure build settings:
   - **Build command**: `npm run build:client`
   - **Publish directory**: `dist/public`
   - **Base directory**: (leave empty)
5. Click **"Deploy site"**

**Option 2: Netlify CLI**

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Login
netlify login

# Initialize
netlify init

# Deploy
netlify deploy --prod
```

#### 2.5 Update CORS in Backend

Update Railway environment variables to include your Netlify URL:

```
ALLOWED_ORIGINS=https://your-app.netlify.app,https://www.your-custom-domain.com
```

Then restart the Railway service.

### Step 3: Test the Deployment

1. Visit your Netlify URL: `https://your-app.netlify.app`
2. Open browser console (F12)
3. Try sending a message
4. Verify API calls go to Railway backend
5. Test voice features (requires HTTPS ✅)

---

## Option B: Frontend (Netlify) + Backend (Render)

Similar to Railway but using Render.com (also has generous free tier).

### Step 1: Deploy Backend to Render

#### 1.1 Create Web Service

1. Go to https://render.com
2. Click **"New +"** → **"Web Service"**
3. Connect your GitHub repository
4. Configure:
   - **Name**: `voxchat-backend`
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
   - **Instance Type**: `Free` (or `Starter` for better performance)

#### 1.2 Add Environment Variables

In Render dashboard, go to **Environment** tab:

```
NODE_ENV=production
GITHUB_TOKEN=ghp_your_token_here
SESSION_SECRET=generate-with-openssl-rand-base64-32
ALLOWED_ORIGINS=https://your-app.netlify.app
```

#### 1.3 Get Render Backend URL

After deployment, Render provides a URL like:
```
https://voxchat-backend.onrender.com
```

### Step 2: Deploy Frontend to Netlify

Follow the same steps as Option A, but update `netlify.toml` redirects:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://voxchat-backend.onrender.com/api/:splat"
  status = 200
  force = true
```

**⚠️ Render Free Tier Note**: Free instances sleep after 15 minutes of inactivity. First request after sleep takes ~30 seconds to wake up.

---

## Option C: Netlify Functions (Full Serverless)

This requires significant modifications since your app uses in-memory storage. Only recommended if you want everything on Netlify.

### Required Changes

#### 1. Move to Database Storage

You **cannot** use in-memory storage with serverless functions. Must implement database:

```bash
# Install Neon serverless driver (already in your dependencies)
npm install @neondatabase/serverless drizzle-orm
```

Update `server/storage.ts` to use actual database instead of `MemStorage`.

#### 2. Create Netlify Functions

Create `netlify/functions/` directory structure:

```
netlify/
  functions/
    messages.ts        # GET /api/messages
    send-message.ts    # POST /api/messages
    delete-messages.ts # DELETE /api/messages
    health.ts          # GET /api/health
```

#### 3. Example Function

`netlify/functions/messages.ts`:

```typescript
import { Handler, HandlerEvent, HandlerContext } from '@netlify/functions';
import { getMessages } from '../../server/routes';

export const handler: Handler = async (
  event: HandlerEvent,
  context: HandlerContext
) => {
  // CORS headers
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  try {
    // Your logic here
    const messages = await getMessages();
    
    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(messages),
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
```

#### 4. Update netlify.toml

```toml
[build]
  command = "npm run build:client && npm run build:functions"
  publish = "dist/public"
  functions = "netlify/functions"

[build.environment]
  NODE_VERSION = "20"

[[redirects]]
  from = "/api/*"
  to = "/.netlify/functions/:splat"
  status = 200

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

**⚠️ Warning**: This approach requires:
- Rewriting all API endpoints as separate functions
- Implementing database persistence
- Managing cold starts (slower initial responses)
- More complex deployment

**Recommendation**: Use Option A or B instead unless you have specific reasons for full Netlify deployment.

---

## Configuration Files Summary

### Required Files

1. **`netlify.toml`** - Netlify configuration (create in root)
2. **`.env`** - Local environment variables (DO NOT commit)
3. **`package.json`** - Updated with `build:client` script

### Optional Files

4. **`client/src/lib/api.ts`** - API base URL configuration
5. **`.nvmrc`** - Node version for Netlify (create with content: `20`)

### Create .nvmrc

```bash
echo "20" > .nvmrc
```

---

## Environment Variables Reference

### Railway/Render Backend

```bash
NODE_ENV=production
PORT=5000
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxx
SESSION_SECRET=xxxxxxxxxxxxxxxxxxxxx
ALLOWED_ORIGINS=https://your-app.netlify.app,https://custom-domain.com
DATABASE_URL=postgresql://... # Optional
```

### Netlify Frontend

Netlify doesn't need environment variables with the redirect approach, but if you use `VITE_API_BASE_URL`:

```bash
VITE_API_BASE_URL=https://your-backend.railway.app
```

Add in Netlify dashboard: **Site settings** → **Environment variables**

---

## Custom Domain Setup

### Add Custom Domain to Netlify

1. Go to **Site settings** → **Domain management**
2. Click **"Add custom domain"**
3. Follow DNS configuration instructions
4. Netlify automatically provisions SSL certificate

### Add Custom Domain to Railway

1. Go to Railway project settings → **Domains**
2. Click **"Custom Domain"**
3. Add your domain (e.g., `api.yourdomain.com`)
4. Update DNS with CNAME record
5. Update `ALLOWED_ORIGINS` to include new domain

### Update netlify.toml

```toml
[[redirects]]
  from = "/api/*"
  to = "https://api.yourdomain.com/api/:splat"
  status = 200
  force = true
```

---

## Testing & Troubleshooting

### Test API Connection

```bash
# Test backend directly
curl https://your-backend.railway.app/api/health

# Test through Netlify
curl https://your-app.netlify.app/api/health
```

### Common Issues

#### 1. CORS Errors

**Symptom**: Console shows "blocked by CORS policy"

**Fix**: Add Netlify URL to backend `ALLOWED_ORIGINS`:
```bash
# In Railway/Render environment variables
ALLOWED_ORIGINS=https://your-app.netlify.app
```

#### 2. 404 on API Routes

**Symptom**: `/api/messages` returns 404

**Fix**: Check `netlify.toml` redirects are correct:
```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-backend.railway.app/api/:splat"
  status = 200
  force = true
```

#### 3. Build Failures on Netlify

**Symptom**: Build fails with TypeScript errors

**Fix**: Use `build:client` instead of `build`:
```toml
[build]
  command = "npm run build:client"
```

#### 4. Voice Features Not Working

**Symptom**: Microphone doesn't work

**Causes**:
- ✅ Netlify provides HTTPS automatically
- Check browser permissions
- Test in Chrome/Edge (better support)

#### 5. Railway Free Tier Timeout

**Symptom**: First request takes 30+ seconds

**Fix**: Railway free tier has $5 credit/month, then sleeps. Upgrade to $5/month for always-on.

#### 6. Environment Variables Not Loading

**Symptom**: Backend shows "TOKEN_NOT_CONFIGURED"

**Fix**: 
- Verify variables in Railway/Render dashboard
- Restart service after adding variables
- Check for typos in variable names

### Debug Mode

Enable verbose logging in Railway/Render:

```bash
# Add to environment variables
LOG_LEVEL=debug
DEBUG=*
```

View logs:
- **Railway**: Click on deployment → View logs
- **Render**: Dashboard → Logs tab

---

## Deployment Checklist

### Before Deploying

- [ ] Code pushed to GitHub
- [ ] `netlify.toml` created with correct backend URL
- [ ] `build:client` script added to `package.json`
- [ ] `.nvmrc` file created with Node 20
- [ ] Environment variables prepared

### Backend Deployment (Railway/Render)

- [ ] Repository connected
- [ ] Environment variables added
- [ ] Build completes successfully
- [ ] Backend URL obtained
- [ ] Health check responds: `/api/health`
- [ ] CORS configured with Netlify URL

### Frontend Deployment (Netlify)

- [ ] Repository connected to Netlify
- [ ] Build command: `npm run build:client`
- [ ] Publish directory: `dist/public`
- [ ] Redirects configured in `netlify.toml`
- [ ] Build completes successfully
- [ ] Site deployed and accessible

### Post-Deployment Testing

- [ ] Frontend loads without errors
- [ ] API calls work (check Network tab)
- [ ] Send message works
- [ ] Voice input works (microphone permission)
- [ ] Voice output works (assistant speaks)
- [ ] Theme toggle works
- [ ] Mobile responsive
- [ ] HTTPS enabled (check padlock icon)

---

## Cost Breakdown

### Free Tier Limits

**Netlify (Frontend):**
- ✅ 100GB bandwidth/month
- ✅ 300 build minutes/month
- ✅ Unlimited sites
- ✅ Free SSL certificates
- ✅ Custom domains

**Railway (Backend):**
- ✅ $5 free credit/month
- ⚠️ Sleeps after credit exhausted
- Upgrade: $5/month for 8GB RAM, always-on

**Render (Backend):**
- ✅ Free tier available
- ⚠️ Sleeps after 15 min inactivity
- ⚠️ 750 hours/month (31 days)
- Upgrade: $7/month for always-on

### Recommended Setup

**For Development/Testing:**
- Netlify (Free) + Railway (Free $5 credit)
- Total: **$0/month**

**For Production:**
- Netlify (Free or Pro $19/month)
- Railway ($5-20/month depending on usage)
- Total: **$5-39/month**

---

## Continuous Deployment

### Auto-Deploy on Git Push

Both Netlify and Railway support automatic deployments:

**Netlify:**
1. Connected to GitHub repo
2. Deploys automatically on push to `main` branch
3. Preview deployments for pull requests

**Railway:**
1. Connected to GitHub repo
2. Auto-deploys on push to `main`
3. Manual deploys from dashboard available

### Branch-Based Deployments

**Staging Environment:**
```bash
# Create staging branch
git checkout -b staging
git push origin staging
```

Create separate deployments:
- `main` → Production
- `staging` → Staging environment

Configure in Netlify/Railway to watch different branches.

---

## Monitoring

### Built-in Monitoring

**Netlify:**
- Analytics: Site settings → Analytics
- Deploy logs: Deploys → Click deployment
- Functions logs: Functions → Select function

**Railway:**
- Metrics: Project → Metrics tab
- Logs: Project → Deployments → View logs
- Alerts: Configure in project settings

### External Monitoring

Add uptime monitoring:
- **UptimeRobot**: Free, 5-minute checks
- **Better Uptime**: Free tier available
- **Freshping**: Free up to 50 checks

Monitor these endpoints:
- `https://your-app.netlify.app` (frontend)
- `https://your-backend.railway.app/api/health` (backend)

---

## Quick Start Commands

```bash
# 1. Prepare for deployment
git add .
git commit -m "Prepare for deployment"
git push origin main

# 2. Add build:client script to package.json
npm pkg set scripts.build:client="vite build"

# 3. Create netlify.toml (use template above)

# 4. Create .nvmrc
echo "20" > .nvmrc

# 5. Deploy backend to Railway/Render (via dashboard)

# 6. Deploy frontend to Netlify (via dashboard)

# 7. Test
curl https://your-app.netlify.app/api/health
```

---

## Support

### Documentation
- Netlify Docs: https://docs.netlify.com
- Railway Docs: https://docs.railway.app
- Render Docs: https://render.com/docs

### Community
- Netlify Community: https://answers.netlify.com
- Railway Discord: https://discord.gg/railway
- Render Community: https://community.render.com

---

## Conclusion

**Recommended Approach**: Option A (Netlify + Railway)

This provides:
- ✅ Fast global CDN for frontend
- ✅ Stateful backend that works with in-memory storage
- ✅ Easy deployment and management
- ✅ Free tier to start
- ✅ Automatic SSL and custom domains
- ✅ Good developer experience

**Next Steps:**
1. Deploy backend to Railway first
2. Get backend URL
3. Update `netlify.toml` with backend URL
4. Deploy frontend to Netlify
5. Test thoroughly
6. Add custom domain (optional)

Good luck with your deployment! 🚀
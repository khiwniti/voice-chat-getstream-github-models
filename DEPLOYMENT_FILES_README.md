# Deployment Files README

This document explains all the deployment configuration files added to your project.

---

## 📁 Files Overview

### 1. `netlify.toml` ⭐ IMPORTANT
**Purpose**: Netlify configuration file for frontend deployment

**What it does**:
- Configures build command and output directory
- Redirects API calls to your Railway/Render backend
- Sets up security headers (CSP, XSS protection, etc.)
- Configures caching for static assets
- Handles SPA routing (all routes → index.html)

**Action Required**:
```toml
# YOU MUST UPDATE THIS LINE:
to = "YOUR_BACKEND_URL/api/:splat"

# Replace with your actual Railway URL:
to = "https://voxchat-production.up.railway.app/api/:splat"
```

### 2. `.nvmrc`
**Purpose**: Specifies Node.js version for Netlify

**What it does**:
- Tells Netlify to use Node.js version 20
- Ensures consistent builds across environments

**Content**:
```
20
```

**Action Required**: None (already configured)

### 3. `.dockerignore`
**Purpose**: Excludes files from Docker builds

**What it does**:
- Reduces Docker image size
- Speeds up builds
- Excludes dev files, node_modules, etc.

**Action Required**: None (only needed if using Docker)

### 4. `.env.production.example`
**Purpose**: Template for production environment variables

**What it does**:
- Shows all required and optional environment variables
- Includes descriptions and examples
- Serves as documentation

**Action Required**: 
- Copy to create your actual `.env` file (DON'T commit the actual file)
- Fill in your real values

### 5. `package.json` (Modified)
**Purpose**: Added separate build scripts

**What was added**:
```json
"build:client": "vite build",
"build:server": "esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist"
```

**Why**:
- `build:client` → Used by Netlify (frontend only)
- `build:server` → Used by Railway/Render (backend only)
- `build` → Builds both (for local testing)

**Action Required**: None (already updated)

---

## 📚 Documentation Files

### 6. `NETLIFY_DEPLOYMENT_GUIDE.md`
**Purpose**: Comprehensive deployment guide

**Contents**:
- Option A: Netlify + Railway (Recommended)
- Option B: Netlify + Render
- Option C: Full Netlify (with Functions)
- Configuration details
- Troubleshooting guide
- Cost breakdown

**When to use**: Read this for detailed understanding of deployment options

### 7. `PRODUCTION_DEPLOYMENT_GUIDE.md`
**Purpose**: Complete production deployment guide

**Contents**:
- VPS deployment (DigitalOcean, AWS EC2)
- Docker deployment
- PaaS deployment (Heroku, Railway, Render)
- Security hardening
- Performance optimization
- Monitoring setup

**When to use**: For advanced deployment scenarios or VPS hosting

### 8. `DEPLOY_NOW.md` ⭐ START HERE
**Purpose**: Quick-start deployment checklist

**Contents**:
- Step-by-step instructions (15 minutes)
- Railway backend setup
- Netlify frontend setup
- Testing checklist
- Troubleshooting tips

**When to use**: Follow this for fastest deployment path

### 9. `DEPLOYMENT_FILES_README.md` (This File)
**Purpose**: Explains what each deployment file does

---

## 🚀 Deployment Flow

```
┌─────────────────────────────────────────────┐
│  1. Read DEPLOY_NOW.md                      │
│     (Quick 15-minute deployment)            │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  2. Deploy Backend to Railway               │
│     - Sign up at railway.app                │
│     - Connect GitHub repo                   │
│     - Add environment variables             │
│     - Get Railway URL                       │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  3. Update netlify.toml                     │
│     - Replace YOUR_BACKEND_URL              │
│     - Commit and push changes               │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  4. Deploy Frontend to Netlify              │
│     - Sign up at netlify.com                │
│     - Connect GitHub repo                   │
│     - Build command: npm run build:client   │
│     - Publish: dist/public                  │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  5. Update CORS in Railway                  │
│     - Add Netlify URL to ALLOWED_ORIGINS    │
│     - Redeploy Railway                      │
└─────────────────┬───────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────┐
│  6. Test Your Deployment                    │
│     - Visit Netlify URL                     │
│     - Test chat functionality               │
│     - Test voice features                   │
│     - Check browser console                 │
└─────────────────────────────────────────────┘
```

---

## 🔧 Configuration Checklist

### Before Deploying

- [ ] Code pushed to GitHub repository
- [ ] GitHub Personal Access Token ready (https://github.com/settings/tokens)
- [ ] Strong session secret generated (`openssl rand -base64 32`)
- [ ] Decided on deployment platform (Railway recommended)

### Files to Update

- [ ] `netlify.toml` - Replace `YOUR_BACKEND_URL` with actual Railway URL
- [ ] `.env` - Create from `.env.production.example` template (DON'T commit)

### Files Already Configured (No Changes Needed)

- [x] `.nvmrc` - Node version 20
- [x] `package.json` - Build scripts added
- [x] `.dockerignore` - Docker exclusions configured

---

## 🎯 Quick Commands Reference

### Local Development
```bash
npm run dev              # Start dev server (port 5000)
npm run check            # TypeScript type checking
```

### Building
```bash
npm run build:client     # Build frontend only (for Netlify)
npm run build:server     # Build backend only (for Railway)
npm run build            # Build both (for local testing)
```

### Testing
```bash
npm start                # Run production build locally
curl http://localhost:5000/api/health  # Test health endpoint
```

### Deployment Testing
```bash
# Test Railway backend
curl https://your-railway-url.up.railway.app/api/health

# Test Netlify frontend + API proxy
curl https://your-app-name.netlify.app/api/health
```

---

## 🌐 Environment Variables by Platform

### Railway/Render (Backend)
Required:
- `NODE_ENV=production`
- `PORT=5000`
- `GITHUB_TOKEN=ghp_...` (from GitHub settings)
- `SESSION_SECRET=...` (generate with openssl)
- `ALLOWED_ORIGINS=https://your-app.netlify.app` (your Netlify URL)

Optional:
- `DATABASE_URL=postgresql://...` (if using PostgreSQL)
- `LOG_LEVEL=info`
- `SENTRY_DSN=https://...` (if using Sentry)

### Netlify (Frontend)
Not needed if using redirects in `netlify.toml` (recommended approach).

Optional if NOT using redirects:
- `VITE_API_BASE_URL=https://your-railway-url.up.railway.app`

---

## 📝 Important Notes

### Security
- ✅ **DO** commit: `netlify.toml`, `.nvmrc`, `.dockerignore`, `.env.production.example`
- ❌ **DO NOT** commit: `.env`, `.env.production`, `.env.local`
- ✅ **DO** use strong SESSION_SECRET (32+ characters)
- ✅ **DO** restrict ALLOWED_ORIGINS to your actual domains
- ❌ **DO NOT** grant broad GitHub token permissions (only `read:user`)

### Costs
- **Railway**: $5 free credit/month → sleeps after exhausted → $5/month for always-on
- **Netlify**: 100GB bandwidth/month free → $19/month for Pro (optional)
- **Total to start**: $0/month using free tiers! 🎉

### Support
- Railway Docs: https://docs.railway.app
- Netlify Docs: https://docs.netlify.com
- Railway Community: https://discord.gg/railway
- Netlify Community: https://answers.netlify.com

---

## 🆘 Troubleshooting

### "Cannot find netlify.toml"
**Solution**: File is in project root. Make sure you're in the correct directory.

### "YOUR_BACKEND_URL is not defined"
**Solution**: Edit `netlify.toml` and replace placeholder with your actual Railway URL.

### "Build command failed"
**Solution**: Ensure `build:client` script exists in `package.json`. Should be added already.

### "CORS policy error"
**Solution**: Update `ALLOWED_ORIGINS` in Railway to include your Netlify URL, then redeploy.

### "Voice features not working"
**Solution**: Netlify provides HTTPS automatically ✅. Grant microphone permission. Use Chrome/Edge.

---

## 🎓 Learning Path

1. **Quick Start** → Read `DEPLOY_NOW.md` (15 minutes)
2. **Detailed Guide** → Read `NETLIFY_DEPLOYMENT_GUIDE.md` (30 minutes)
3. **Advanced** → Read `PRODUCTION_DEPLOYMENT_GUIDE.md` (1 hour)
4. **This File** → Reference for file purposes and configs

---

## ✅ Deployment Success Criteria

Your deployment is successful when:

- [ ] Frontend loads at `https://your-app-name.netlify.app`
- [ ] No console errors (press F12)
- [ ] Can send text messages and receive AI responses
- [ ] Microphone button works (browser asks for permission)
- [ ] Voice input gets transcribed correctly
- [ ] AI responses are spoken aloud
- [ ] Theme toggle works (light/dark mode)
- [ ] HTTPS enabled (green padlock in browser)

---

## 📞 Next Steps After Deployment

1. ✅ Test all features thoroughly
2. ✅ Add custom domain (optional)
3. ✅ Set up uptime monitoring (recommended - use UptimeRobot)
4. ✅ Share your app with users! 🌍
5. ✅ Monitor Railway/Netlify dashboards for usage
6. ✅ Read project documentation (`CLAUDE.md`, `VOICE_FEATURES.md`)

---

## 🎉 You're Ready!

Start with **`DEPLOY_NOW.md`** for the fastest path to deployment!

Questions? Issues? Check the troubleshooting sections in each guide.

Good luck with your deployment! 🚀
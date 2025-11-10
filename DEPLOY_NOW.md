# 🚀 Deploy NOW - Quick Start Guide

Complete deployment in **15 minutes** using Railway (backend) + Netlify (frontend).

---

## Prerequisites

✅ GitHub account  
✅ Code pushed to GitHub repository  
✅ GitHub Personal Access Token ready (or create during setup)

---

## Part 1: Deploy Backend to Railway (5 minutes)

### Step 1: Sign Up & Connect
1. Go to **https://railway.app**
2. Click **"Start a New Project"**
3. Click **"Login with GitHub"**
4. Authorize Railway to access your repositories

### Step 2: Create Project
1. Click **"Deploy from GitHub repo"**
2. Select your **Vox Chat Assistant** repository
3. Railway auto-detects Node.js project ✅
4. Wait for initial deployment (~2 minutes)

### Step 3: Add Environment Variables
1. Click on your project
2. Go to **"Variables"** tab
3. Click **"New Variable"** and add these:

```
NODE_ENV=production
```

```
PORT=5000
```

```
GITHUB_TOKEN=ghp_your_token_here
```
📝 **Get GitHub Token**: https://github.com/settings/tokens  
   - Click "Generate new token (classic)"
   - Select scope: `read:user`
   - Copy token and paste above

```
SESSION_SECRET=generate_strong_random_32_char_secret
```
📝 **Generate secret**: Open terminal and run:
```bash
openssl rand -base64 32
```
Or use: https://1password.com/password-generator/

```
ALLOWED_ORIGINS=https://your-app-name.netlify.app
```
⚠️ **NOTE**: We'll update this after Netlify deployment

### Step 4: Get Backend URL
1. Go to **"Settings"** tab
2. Click **"Generate Domain"** under Public Networking
3. Copy the URL (e.g., `voxchat-production.up.railway.app`)
4. **SAVE THIS URL** - you need it for Netlify! 📋

### Step 5: Test Backend
```bash
curl https://your-railway-url.up.railway.app/api/health
```
✅ Should return: `{"status":"healthy",...}`

---

## Part 2: Deploy Frontend to Netlify (5 minutes)

### Step 1: Update Configuration Files

#### 1.1 Update `netlify.toml`
Open `netlify.toml` in your project root and replace `YOUR_BACKEND_URL` with your Railway URL:

```toml
[[redirects]]
  from = "/api/*"
  to = "https://your-railway-url.up.railway.app/api/:splat"
  status = 200
  force = true

[[redirects]]
  from = "/health"
  to = "https://your-railway-url.up.railway.app/health"
  status = 200
  force = true
```

#### 1.2 Commit Changes
```bash
git add netlify.toml
git commit -m "Configure Netlify with Railway backend URL"
git push origin main
```

### Step 2: Deploy to Netlify

1. Go to **https://app.netlify.com**
2. Click **"Add new site"** → **"Import an existing project"**
3. Click **"Deploy with GitHub"**
4. Authorize Netlify to access your repositories
5. Select your **Vox Chat Assistant** repository

### Step 3: Configure Build Settings

Netlify auto-detects settings from `netlify.toml`, but verify:

- **Branch to deploy**: `main`
- **Build command**: `npm run build:client`
- **Publish directory**: `dist/public`

Click **"Deploy site"**

### Step 4: Wait for Deployment
- Initial deploy takes ~3-5 minutes
- Watch build logs in real-time
- Look for "Site is live" message ✅

### Step 5: Get Frontend URL
1. Netlify assigns URL like: `random-name-12345.netlify.app`
2. Click **"Site settings"** → **"Change site name"** to customize
3. **COPY YOUR NETLIFY URL** 📋

---

## Part 3: Update CORS Configuration (2 minutes)

### Step 1: Update Railway CORS
1. Go back to **Railway dashboard**
2. Open your project
3. Go to **"Variables"** tab
4. Find `ALLOWED_ORIGINS` variable
5. Click **Edit** and update with your Netlify URL:
```
https://your-app-name.netlify.app
```
6. Add custom domain if you have one:
```
https://your-app-name.netlify.app,https://www.yourdomain.com
```

### Step 2: Redeploy Railway
1. Go to **"Deployments"** tab
2. Click **"Redeploy"** on latest deployment
3. Wait ~30 seconds for restart

---

## Part 4: Test Your Deployment (3 minutes)

### ✅ Checklist

Visit your Netlify URL: `https://your-app-name.netlify.app`

- [ ] **Page loads** without errors
- [ ] **No console errors** (press F12 → Console tab)
- [ ] **Send a text message** - gets AI response
- [ ] **Click microphone icon** - browser asks for permission
- [ ] **Speak a message** - gets transcribed and AI responds
- [ ] **AI response is spoken** - you hear the voice
- [ ] **Theme toggle works** - switches between light/dark
- [ ] **HTTPS enabled** - green padlock in address bar

### 🐛 If something doesn't work:

**Backend not responding:**
```bash
# Test Railway backend directly
curl https://your-railway-url.up.railway.app/api/health
```

**CORS errors in console:**
- Check `ALLOWED_ORIGINS` in Railway includes your Netlify URL
- Verify no typos in the URL
- Redeploy Railway after changes

**Voice not working:**
- Netlify provides HTTPS automatically ✅
- Grant microphone permission in browser
- Try Chrome/Edge (better Web Speech API support)

**Build failed on Netlify:**
- Check build logs in Netlify dashboard
- Verify `build:client` script exists in `package.json`
- Verify `netlify.toml` syntax is correct

---

## Part 5: Optional Enhancements

### Custom Domain (Netlify)
1. Go to **"Domain settings"** in Netlify
2. Click **"Add custom domain"**
3. Follow DNS configuration instructions
4. SSL certificate auto-provisioned ✅

### Custom Domain (Railway Backend)
1. Go to Railway project → **"Settings"** → **"Domains"**
2. Click **"Custom Domain"**
3. Add subdomain: `api.yourdomain.com`
4. Update DNS with CNAME record
5. Update `ALLOWED_ORIGINS` and `netlify.toml`

### Enable Monitoring
1. Add **UptimeRobot** (free): https://uptimerobot.com
2. Monitor: `https://your-app-name.netlify.app/api/health`
3. Get email alerts if site goes down

### View Metrics
Visit these URLs to see app metrics:
- Health: `https://your-app-name.netlify.app/api/health`
- Metrics: `https://your-app-name.netlify.app/api/metrics`
- Performance: `https://your-app-name.netlify.app/api/metrics/summary/performance`

---

## Continuous Deployment

🎉 **Automatic deployments enabled!**

Every time you push to `main` branch:
1. Railway auto-deploys backend
2. Netlify auto-deploys frontend
3. No manual steps needed

To deploy changes:
```bash
git add .
git commit -m "Your changes"
git push origin main
```

Watch deployments:
- **Railway**: Dashboard → Deployments
- **Netlify**: Dashboard → Deploys

---

## Cost Summary

### Free Tier Limits

**Railway:**
- $5 free credit per month
- Enough for ~500 hours of runtime
- Sleeps after credit exhausted
- **Upgrade**: $5/month for always-on

**Netlify:**
- 100GB bandwidth/month (free)
- 300 build minutes/month (free)
- Unlimited sites
- Free SSL certificates
- **Upgrade**: $19/month for Pro features (optional)

### Total Cost to Start
**$0/month** using free tiers! 🎉

---

## Quick Reference

### Important URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Railway Dashboard | https://railway.app/dashboard | Manage backend |
| Netlify Dashboard | https://app.netlify.com | Manage frontend |
| GitHub Tokens | https://github.com/settings/tokens | Create API token |
| Frontend (Live) | https://your-app-name.netlify.app | Your deployed app |
| Backend (API) | https://your-railway-url.up.railway.app | Backend API |

### Useful Commands

```bash
# Test backend health
curl https://your-railway-url.up.railway.app/api/health

# Test frontend API proxy
curl https://your-app-name.netlify.app/api/health

# Generate SESSION_SECRET
openssl rand -base64 32

# View Railway logs (install Railway CLI first)
railway logs

# View Netlify logs (install Netlify CLI first)
netlify logs
```

### Environment Variables Quick Copy

For Railway dashboard:

```
NODE_ENV=production
PORT=5000
GITHUB_TOKEN=ghp_your_token_here
SESSION_SECRET=your_32_char_secret_here
ALLOWED_ORIGINS=https://your-app-name.netlify.app
```

---

## Troubleshooting

### Common Issues

**1. Railway: "Application failed to respond"**
- Check environment variables are set correctly
- Verify `GITHUB_TOKEN` is valid
- Check Railway logs for errors

**2. Netlify: "Build failed"**
- Ensure `build:client` script exists in `package.json`
- Verify `netlify.toml` syntax
- Check Netlify build logs for specific error

**3. CORS error in browser console**
- Update `ALLOWED_ORIGINS` in Railway
- Must include exact Netlify URL (with https://)
- Redeploy Railway after changing variables

**4. Voice features not working**
- HTTPS required - Netlify provides this automatically ✅
- Grant microphone permissions in browser
- Use Chrome or Edge for best compatibility

**5. Railway free tier exhausted**
- Railway shows "Credit exhausted" message
- Service sleeps until next month OR
- Upgrade to $5/month for always-on

### Get Help

- **Railway Community**: https://discord.gg/railway
- **Netlify Support**: https://answers.netlify.com
- **Project Docs**: See `NETLIFY_DEPLOYMENT_GUIDE.md` for detailed info

---

## Next Steps

1. ✅ Test all features thoroughly
2. ✅ Add custom domain (optional)
3. ✅ Set up monitoring (recommended)
4. ✅ Share your deployed app! 🎉
5. ✅ Star the repo on GitHub

---

## Success! 🎉

Your Vox Chat Assistant is now live at:
**https://your-app-name.netlify.app**

Share it with the world! 🌍

---

## Deployment Checklist

Print this checklist and mark off as you complete:

### Backend (Railway)
- [ ] Railway account created
- [ ] Repository connected
- [ ] Environment variables added
- [ ] GitHub token configured
- [ ] Session secret generated
- [ ] Backend deployed successfully
- [ ] Railway URL copied
- [ ] Health check responds

### Frontend (Netlify)
- [ ] netlify.toml updated with Railway URL
- [ ] Changes committed and pushed
- [ ] Netlify account created
- [ ] Repository connected
- [ ] Build settings verified
- [ ] Frontend deployed successfully
- [ ] Netlify URL copied

### Integration
- [ ] ALLOWED_ORIGINS updated in Railway
- [ ] Railway redeployed
- [ ] CORS working (no console errors)
- [ ] API calls successful
- [ ] Voice input works
- [ ] Voice output works
- [ ] Theme toggle works

### Optional
- [ ] Custom domain configured
- [ ] Monitoring enabled
- [ ] Documentation updated
- [ ] Team notified

---

**Need more details?** See `NETLIFY_DEPLOYMENT_GUIDE.md` for comprehensive documentation.

**Ready to deploy?** Start with Part 1! 🚀
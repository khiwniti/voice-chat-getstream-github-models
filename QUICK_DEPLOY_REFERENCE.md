# ⚡ Quick Deploy Reference Card

## 🎯 Deployment Flow (15 min)

```
GitHub → Railway (Backend) → Update netlify.toml → Netlify (Frontend) → LIVE!
```

## 📋 Checklist

### Before You Start
- [ ] Code on GitHub
- [ ] GitHub account ready
- [ ] 15 minutes available

### Railway Backend (5 min)
- [ ] Go to https://railway.app
- [ ] Connect GitHub repo
- [ ] Add 5 environment variables (see below)
- [ ] Copy Railway URL

### Netlify Frontend (5 min)
- [ ] Edit `netlify.toml` → Replace `YOUR_BACKEND_URL`
- [ ] Commit and push to GitHub
- [ ] Go to https://netlify.com
- [ ] Connect GitHub repo
- [ ] Deploy (auto-detects settings)

### Final Steps (5 min)
- [ ] Update Railway `ALLOWED_ORIGINS` with Netlify URL
- [ ] Test: Send message, use voice
- [ ] Share your app! 🎉

## 🔑 Environment Variables

### Railway Dashboard → Variables Tab

```bash
NODE_ENV=production
PORT=5000
GITHUB_TOKEN=ghp_xxxxx
SESSION_SECRET=xxxxx
ALLOWED_ORIGINS=https://your-app.netlify.app
```

**Get GitHub Token**: https://github.com/settings/tokens (scope: `read:user`)
**Generate Secret**: `openssl rand -base64 32`

## 📝 Key Files

| File | Action Required |
|------|----------------|
| `netlify.toml` | ⚠️ UPDATE: Replace `YOUR_BACKEND_URL` |
| `.nvmrc` | ✅ Ready |
| `package.json` | ✅ Ready (build scripts added) |
| `.dockerignore` | ✅ Ready |

## 🆘 Common Issues

| Problem | Solution |
|---------|----------|
| Build fails | Verify `build:client` in package.json ✅ |
| CORS errors | Add Netlify URL to Railway `ALLOWED_ORIGINS` |
| API 404s | Update `netlify.toml` with Railway URL |
| Voice fails | Grant mic permission, use Chrome/Edge |

## 💰 Cost

- **Railway**: FREE ($5 credit/month)
- **Netlify**: FREE (100GB bandwidth/month)
- **Total**: $0/month 🎉

## 📚 Full Guides

- 👉 **START**: `START_DEPLOYMENT_HERE.md`
- 📖 **DETAILED**: `DEPLOY_NOW.md`
- 🔍 **COMPREHENSIVE**: `NETLIFY_DEPLOYMENT_GUIDE.md`

## ✅ Test Your Deployment

Visit: `https://your-app.netlify.app`

- [ ] Page loads
- [ ] No console errors
- [ ] Send text message → AI responds
- [ ] Click mic → Grant permission → Speak
- [ ] Voice transcribed and AI responds
- [ ] Hear AI response spoken
- [ ] Toggle theme works
- [ ] Green padlock (HTTPS)

## 🎯 Quick Test Commands

```bash
# Test Railway backend
curl https://your-railway-url.railway.app/api/health

# Test Netlify proxy
curl https://your-app.netlify.app/api/health
```

## 🚀 Deploy NOW!

1. Open `START_DEPLOYMENT_HERE.md`
2. Follow `DEPLOY_NOW.md` step-by-step
3. Deploy in 15 minutes
4. Celebrate! 🎉

---

**Made with ❤️ | Any questions? Check the full guides!**

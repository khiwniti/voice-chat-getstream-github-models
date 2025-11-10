# 🎤 Vox Chat Assistant

A modern, voice-enabled AI chat application built with React, TypeScript, and Express. Talk to AI using your voice or text, with real-time speech recognition and text-to-speech capabilities.

[![Deploy to Netlify](https://www.netlify.com/img/deploy/button.svg)](https://app.netlify.com/start)
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new)

## ✨ Features

- 🎙️ **Voice Chat** - Speak to AI and hear responses with Web Speech API
- 💬 **Text Chat** - Traditional text messaging with AI
- 🌓 **Dark Mode** - Beautiful theme toggle for comfortable viewing
- 🚀 **Fast & Responsive** - Built with Vite for lightning-fast performance
- 🔒 **Secure** - CORS protection, rate limiting, and session management
- 📱 **Mobile-Friendly** - Responsive design works on all devices
- 🌍 **Production-Ready** - Easy deployment to Netlify, Railway, or any platform

## 🎯 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **TanStack Query** for server state management
- **Wouter** for lightweight routing
- **Shadcn UI** components with Radix primitives
- **Tailwind CSS** for styling
- **Web Speech API** for voice features

### Backend
- **Express.js** with TypeScript
- **GitHub Models API** for AI responses
- **In-memory storage** (easily switchable to PostgreSQL)
- **Zod** for validation
- **Express Session** for session management

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- npm or yarn
- GitHub Personal Access Token ([Get one here](https://github.com/settings/tokens))

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/vox-chat-assistant.git
cd vox-chat-assistant

# Install dependencies
npm install

# Copy environment variables
cp .env.production.example .env

# Edit .env and add your GitHub token
# GITHUB_TOKEN=ghp_your_token_here
```

### Development

```bash
# Start development server (port 5000)
npm run dev

# Open browser
http://localhost:5000
```

### Building for Production

```bash
# Build both frontend and backend
npm run build

# Or build separately
npm run build:client  # Frontend only
npm run build:server  # Backend only

# Start production server
npm start
```

## 📦 Deployment

### Quick Deploy (15 minutes)

**Recommended**: Frontend on Netlify + Backend on Railway

1. **Read the deployment guide**
   ```
   📖 START_DEPLOYMENT_HERE.md
   ```

2. **Follow the quick guide**
   ```
   📖 DEPLOY_NOW.md
   ```

3. **Deploy backend to Railway**
   - Sign up at [railway.app](https://railway.app)
   - Connect GitHub repo
   - Add environment variables
   - Get Railway URL

4. **Deploy frontend to Netlify**
   - Update `netlify.toml` with Railway URL
   - Sign up at [netlify.com](https://netlify.com)
   - Connect GitHub repo
   - Deploy!

### Deployment Guides

- 🚀 **[Quick Start](START_DEPLOYMENT_HERE.md)** - Start here!
- 📖 **[Netlify Deployment](NETLIFY_DEPLOYMENT_GUIDE.md)** - Detailed Netlify guide
- 🏭 **[Production Deployment](PRODUCTION_DEPLOYMENT_GUIDE.md)** - VPS, Docker, etc.
- 📋 **[Quick Reference](QUICK_DEPLOY_REFERENCE.md)** - Cheat sheet

## 🔑 Environment Variables

### Required

```bash
NODE_ENV=production
PORT=5000
GITHUB_TOKEN=ghp_xxxxxxxxxxxxxxxxxxxxx
SESSION_SECRET=xxxxxxxxxxxxxxxxxxxxx
ALLOWED_ORIGINS=https://your-app.netlify.app
```

### Optional

```bash
DATABASE_URL=postgresql://...  # If using PostgreSQL
LOG_LEVEL=info                 # Logging level
SENTRY_DSN=https://...         # Error tracking
```

See `.env.production.example` for full configuration.

## 🎤 Voice Features

### Browser Support

| Browser | Voice Input | Voice Output |
|---------|------------|--------------|
| Chrome 25+ | ✅ Excellent | ✅ Excellent |
| Edge 79+ | ✅ Excellent | ✅ Excellent |
| Safari 14.1+ | ⚠️ Limited | ✅ Good |
| Firefox | ❌ No support | ✅ Good |

### Requirements

- **HTTPS** - Required for microphone access (Netlify provides this automatically)
- **Microphone permission** - User must grant access
- **Modern browser** - Chrome/Edge recommended

See [VOICE_FEATURES.md](VOICE_FEATURES.md) for detailed documentation.

## 📁 Project Structure

```
vox-chat-assistant/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── pages/         # Route pages
│   │   └── lib/           # Utilities
│   └── index.html
├── server/                 # Express backend
│   ├── index.ts           # Server entry
│   ├── routes.ts          # API routes
│   ├── github-models.ts   # AI client
│   ├── storage.ts         # In-memory storage
│   └── auth.ts            # Authentication
├── shared/                 # Shared types
│   └── schema.ts          # Drizzle schemas
├── .env.production.example # Environment template
├── netlify.toml           # Netlify config
├── package.json           # Dependencies
├── tsconfig.json          # TypeScript config
└── vite.config.ts         # Vite config
```

## 🔧 Development

### Available Scripts

```bash
npm run dev              # Start dev server
npm run build            # Build for production
npm run build:client     # Build frontend only
npm run build:server     # Build backend only
npm start                # Run production build
npm run check            # TypeScript type checking
npm run db:push          # Push database schema
```

### API Endpoints

```
GET  /api/messages       # Get all messages
POST /api/messages       # Send message, get AI response
DELETE /api/messages     # Clear all messages
GET  /api/health         # Health check
GET  /api/metrics        # Application metrics
```

## 🏗️ Architecture

### Mode Separation

Vox Chat Assistant has complete separation between voice and text modes:

- **Voice Mode**: Large "Tap to Speak" button, AI optimized for conversational responses
- **Text Mode**: Traditional text input, AI optimized for formatted responses
- **Mode Tracking**: All messages track `inputMode` and `outputMode` for analytics

See [VOICE_TEXT_SEPARATION.md](VOICE_TEXT_SEPARATION.md) for details.

### AI Integration

Uses GitHub Models API with voice-optimized prompts:

- **Text Mode**: Detailed, formatted responses
- **Voice Mode**: Conversational, natural speech responses
- **Context Aware**: Maintains conversation history (last 10 messages)

## 🛠️ Configuration

### Customization

- **AI Model**: Change in `server/github-models.ts`
- **Theme**: Modify `client/src/components/ThemeToggle.tsx`
- **Styling**: Edit `tailwind.config.ts`
- **Voice Settings**: Adjust in `client/src/hooks/useSpeechSynthesis.ts`

### Rate Limiting

Default: 100 requests per 15 minutes

Adjust in `server/auth.ts`:
```typescript
app.use(rateLimit(100, 15 * 60 * 1000));
```

### CORS

Update allowed origins in `.env`:
```bash
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

## 📊 Monitoring

### Built-in Endpoints

```bash
# Health check
curl https://your-app.com/api/health

# Metrics
curl https://your-app.com/api/metrics

# Performance summary
curl https://your-app.com/api/metrics/summary/performance
```

### Metrics Tracked

- Request counts (total, by method, by route, by status)
- Response times (avg, min, max, p50, p95, p99)
- Voice usage (voice vs text messages, streaming requests)
- AI requests (success/failure rates, token usage)
- System metrics (uptime, memory, CPU)
- Errors (total, by type, last 10 with stack traces)

## 🧹 Cleanup for GitHub

Before pushing to GitHub, remove development files:

```powershell
# Run cleanup script
.\cleanup-for-github.ps1
```

Or see [CLEANUP_FOR_GITHUB.md](CLEANUP_FOR_GITHUB.md) for manual instructions.

## 📚 Documentation

- **[CLAUDE.md](CLAUDE.md)** - Project architecture and patterns
- **[VOICE_FEATURES.md](VOICE_FEATURES.md)** - Voice implementation details
- **[VOICE_TEXT_SEPARATION.md](VOICE_TEXT_SEPARATION.md)** - Mode separation architecture
- **[design_guidelines.md](design_guidelines.md)** - UI/UX specifications
- **[START_DEPLOYMENT_HERE.md](START_DEPLOYMENT_HERE.md)** - Deployment overview
- **[DEPLOY_NOW.md](DEPLOY_NOW.md)** - Quick deployment guide
- **[NETLIFY_DEPLOYMENT_GUIDE.md](NETLIFY_DEPLOYMENT_GUIDE.md)** - Netlify deployment
- **[PRODUCTION_DEPLOYMENT_GUIDE.md](PRODUCTION_DEPLOYMENT_GUIDE.md)** - Production deployment

## 🤝 Contributing

Contributions are welcome! Please follow these guidelines:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 🐛 Known Limitations

- **In-memory storage**: Messages lost on server restart (activate PostgreSQL for persistence)
- **No authentication**: Open endpoint, no user sessions
- **Voice browser support**: Limited in Firefox, best in Chrome/Edge
- **Single conversation**: No multi-conversation or export support

## 📝 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Powered by [GitHub Models API](https://github.com/marketplace/models)
- UI components from [Shadcn UI](https://ui.shadcn.com/)
- Icons from [Lucide](https://lucide.dev/)

## 📧 Support

- **Documentation**: See guides in this repository
- **Issues**: Open an issue on GitHub
- **Discussions**: Use GitHub Discussions for questions

## 🎉 Demo

Try it live: [Your Demo URL]

## 💰 Costs

- **Netlify**: Free tier (100GB bandwidth/month)
- **Railway**: Free $5 credit/month
- **GitHub Models**: Free tier available
- **Total to start**: $0/month! 🎉

## 🚀 Get Started Now!

```bash
# 1. Clone and install
git clone https://github.com/yourusername/vox-chat-assistant.git
cd vox-chat-assistant
npm install

# 2. Configure
cp .env.production.example .env
# Add your GITHUB_TOKEN to .env

# 3. Run
npm run dev

# 4. Deploy
# Read START_DEPLOYMENT_HERE.md and follow DEPLOY_NOW.md
```

---

**Made with ❤️ by [Your Name]**

**Star this repo if you find it helpful! ⭐**
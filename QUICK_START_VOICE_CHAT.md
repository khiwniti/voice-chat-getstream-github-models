# Quick Start Guide - Voice Chat Integration

Get your real-time voice chat with AI up and running in 5 minutes!

## 🚀 Quick Setup

### 1. Get Your API Credentials

#### GitHub Token (Free)
1. Visit https://github.com/settings/tokens
2. Click "Generate new token (classic)"
3. Give it a name like "Voice Chat App"
4. No special scopes needed
5. Copy the token (starts with `ghp_`)

#### GetStream.io (Free Trial)
1. Sign up at https://getstream.io
2. Create a new app
3. Go to Dashboard → Your App → API Keys
4. Copy the **API Key** and **API Secret**

### 2. Configure Environment

```bash
cd /workspace/project/HTMLHeadMeta

# Copy the example environment file
cp .env.example .env

# Edit .env and add your credentials
nano .env  # or use your favorite editor
```

Update these lines in `.env`:
```env
GITHUB_TOKEN=ghp_your_actual_token_here
STREAM_API_KEY=your_actual_stream_key_here
STREAM_API_SECRET=your_actual_stream_secret_here
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

### 5. Test It Out

1. Open your browser to `http://localhost:5000`
2. Click "Start Voice Chat"
3. Allow microphone access
4. Start talking!

## 🎯 First Voice Chat

Once the app is running:

1. **Click** the "Start Voice Chat" button
2. **Wait** for the "Connected" status (5-10 seconds)
3. **Speak** into your microphone
4. **Listen** for the AI response
5. **Continue** the conversation naturally

## 📱 Testing the API

### Check Service Status
```bash
curl http://localhost:5000/api/voice-chat/status
```

Expected response:
```json
{
  "available": true,
  "service": "Stream Video with GitHub Models",
  "features": {
    "realTimeVoice": true,
    "aiResponses": true,
    "conversationHistory": true,
    "streaming": true
  }
}
```

### Get Voice Chat Credentials
```bash
curl http://localhost:5000/api/voice-chat/credentials
```

Expected response:
```json
{
  "success": true,
  "credentials": {
    "apiKey": "...",
    "token": "...",
    "callType": "audio_room",
    "callId": "...",
    "userId": "..."
  }
}
```

## 🔧 Troubleshooting

### "Stream Video service not configured"
- Double-check `STREAM_API_KEY` and `STREAM_API_SECRET` in `.env`
- Restart the server after adding credentials
- Verify credentials are correct from GetStream dashboard

### "GitHub token not configured"
- Double-check `GITHUB_TOKEN` in `.env`
- Make sure token starts with `ghp_`
- Try generating a new token if issues persist

### Microphone not working
- Check browser permissions (click lock icon in address bar)
- Try Chrome or Edge (best WebRTC support)
- Test microphone in browser settings first

### Connection takes too long
- Check your internet connection
- Verify firewall isn't blocking WebRTC
- Try a different network if issues persist

## 📚 Next Steps

### Add Voice Chat to Your UI

The voice chat component is already created at:
```
client/src/components/VoiceChat.tsx
```

To use it in your app:

```tsx
import { VoiceChat } from '@/components/VoiceChat';

function MyPage() {
  return (
    <div>
      <h1>Talk to AI</h1>
      <VoiceChat />
    </div>
  );
}
```

### Customize AI Behavior

Edit `server/github-models.ts` to customize the AI assistant:

```typescript
const systemMessage = {
  role: "system",
  content: "You are [YOUR CUSTOM PERSONALITY HERE]..."
};
```

### Monitor Usage

Check active sessions:
```bash
curl http://localhost:5000/api/voice-chat/active
```

View session details:
```bash
curl http://localhost:5000/api/voice-chat/{callId}/session
```

## 🎨 UI Components Included

- **VoiceChat.tsx** - Main voice chat component
- **Microphone indicator** - Visual feedback during speech
- **Connection status** - Real-time connection state
- **Conversation history** - Chat message display
- **Audio controls** - Mute/unmute, end call

## 🌐 Available Endpoints

See `VOICE_CHAT_INTEGRATION.md` for complete API documentation:

- `GET /api/voice-chat/credentials` - Get credentials
- `POST /api/voice-chat/:callType/:callId/connect` - Connect AI
- `POST /api/voice-chat/:callId/message` - Send message
- `POST /api/voice-chat/:callId/stream` - Stream response
- `GET /api/voice-chat/:callId/session` - Get session info
- `DELETE /api/voice-chat/:callType/:callId` - End call
- `GET /api/voice-chat/active` - List active sessions
- `GET /api/voice-chat/status` - Service status

## 💡 Tips

1. **Use Chrome or Edge** - Best WebRTC support
2. **Good microphone** - Better speech recognition
3. **Quiet environment** - Reduces background noise
4. **Clear speech** - AI understands better with clear audio
5. **Short messages** - Better for natural conversation

## 📖 Documentation

- Full docs: `VOICE_CHAT_INTEGRATION.md`
- API reference: See "API Endpoints" section in docs
- Component docs: See inline comments in components

## 🆘 Need Help?

1. Check server logs for errors
2. Verify all environment variables are set
3. Test API endpoints directly with curl
4. Review browser console for frontend errors
5. Check microphone permissions

## ✅ Checklist

Before going live:

- [ ] All environment variables configured
- [ ] Server starts without errors
- [ ] Voice chat connects successfully
- [ ] Microphone works properly
- [ ] AI responds correctly
- [ ] Conversation history displays
- [ ] End call works properly
- [ ] Multiple sessions work
- [ ] Error handling tested

## 🎉 You're Ready!

Your voice chat integration is complete. Start talking to your AI assistant!

For advanced features and customization, see `VOICE_CHAT_INTEGRATION.md`.

---

**Enjoy your AI voice chat! 🎙️🤖**

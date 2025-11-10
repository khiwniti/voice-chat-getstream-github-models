# 🎙️ ElevenLabs TTS - Setup Complete!

## ✅ Your ElevenLabs Integration is Ready!

---

## 📦 What Was Installed

### Backend
- ✅ `server/elevenlabs-tts.ts` - ElevenLabs service
- ✅ `server/routes.ts` - API endpoints added
- ✅ `.env` - API key configured

### Frontend
- ✅ `client/src/hooks/useElevenLabsTTS.ts` - React hook

### API Endpoints Added
- ✅ `GET /api/tts/elevenlabs/status` - Check configuration
- ✅ `GET /api/tts/elevenlabs/voices` - Get available voices
- ✅ `GET /api/tts/elevenlabs/usage` - Check usage stats
- ✅ `POST /api/tts/elevenlabs/synthesize` - Generate speech
- ✅ `POST /api/tts/elevenlabs/stream` - Stream speech (long texts)

---

## 🚀 How to Use

### Option 1: Quick Test (Browser Console)

1. Open your app: http://localhost:5173
2. Open browser console (F12)
3. Run this:

```javascript
fetch('/api/tts/elevenlabs/synthesize', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ text: 'Hello! This is ElevenLabs premium voice.' })
})
.then(r => r.blob())
.then(blob => {
  const audio = new Audio(URL.createObjectURL(blob));
  audio.play();
});
```

### Option 2: Use in React Component

```tsx
import { useElevenLabsTTS } from '@/hooks/useElevenLabsTTS';

function MyComponent() {
  const { speak, isSpeaking, isConfigured, usage } = useElevenLabsTTS({
    fallbackToBrowser: true,  // Fallback if ElevenLabs fails
    autoPlay: true,           // Auto-play audio
    cacheAudio: true,         // Cache to save API calls
  });

  const handleSpeak = () => {
    speak({
      text: "Hello! This is premium quality voice from ElevenLabs.",
      onStart: () => console.log('Started'),
      onEnd: () => console.log('Finished'),
      onError: (err) => console.error(err),
    });
  };

  return (
    <div>
      <button onClick={handleSpeak} disabled={isSpeaking}>
        {isSpeaking ? 'Speaking...' : 'Speak'}
      </button>
      
      {isConfigured && usage && (
        <p>Usage: {usage.characterCount}/{usage.characterLimit}</p>
      )}
    </div>
  );
}
```

### Option 3: Replace Browser TTS in ChatWidget

In `client/src/components/ChatWidget.tsx`:

```tsx
import { useElevenLabsTTS } from '@/hooks/useElevenLabsTTS';

// Replace this line:
// const { speak, stop, isSpeaking } = useSpeechSynthesis();

// With this:
const { speak, stop, isSpeaking } = useElevenLabsTTS({
  fallbackToBrowser: true  // Auto-fallback if ElevenLabs fails
});
```

---

## 🎤 Available Voices

| Voice ID | Name | Description |
|----------|------|-------------|
| `21m00Tcm4TlvDq8ikWAM` | Rachel | Female, calm, young (DEFAULT for English) |
| `EXAVITQu4vr4xnSDxMaL` | Bella | Female, soft, middle-aged (BEST for Thai) |
| `ErXwobaYiN019PkySvjV` | Antoni | Male, well-rounded, young |
| `TxGEqnHWrfWFTfGW9XjX` | Josh | Male, deep, young |
| `MF3mGyEYCl7XYWbV9V6O` | Elli | Female, clear, young |

To use a specific voice:

```typescript
speak({ 
  text: "Hello",
  voiceId: "21m00Tcm4TlvDq8ikWAM"  // Rachel
});
```

---

## 📊 Check Your Usage

### Via API
```bash
curl http://localhost:2222/api/tts/elevenlabs/usage
```

### Via Browser Console
```javascript
fetch('/api/tts/elevenlabs/usage').then(r => r.json()).then(console.log)
```

### Example Output
```json
{
  "characterCount": 150,
  "characterLimit": 10000,
  "charactersRemaining": 9850,
  "percentageUsed": "1.50",
  "nextReset": "2024-12-10T00:00:00.000Z"
}
```

---

## 💰 Your Plan

**API Key:** `sk_85cb...1928` (configured in .env)

Based on your key, you likely have:
- ✅ **FREE TIER**: 10,000 characters/month
- ✅ Resets monthly
- ✅ High-quality voices
- ✅ Fast generation

To check exact plan:
```bash
curl http://localhost:2222/api/tts/elevenlabs/usage
```

To upgrade visit: https://elevenlabs.io/pricing

**Plans:**
- **Starter**: $5/mo (30,000 chars)
- **Creator**: $22/mo (100,000 chars)
- **Pro**: $99/mo (500,000 chars)

---

## ⚡ Performance Tips

### 1. Enable Caching
Audio is automatically cached per text+voice combination. Saves API calls and improves speed.

### 2. Optimize Text
Text is automatically cleaned of markdown and formatted for better speech synthesis.

### 3. Use Smart Fallback
If ElevenLabs fails or quota exceeded, auto-fallback to browser TTS (already configured!).

### 4. Monitor Usage
Check usage regularly to avoid hitting limits:

```typescript
const { usage } = useElevenLabsTTS();
console.log(`Used: ${usage?.percentageUsed}%`);
```

---

## 🧪 Test Your Setup Now

### 1. Restart Your Server
```bash
# Press Ctrl+C to stop current server
yarn dev
```

### 2. Test API Endpoint
```bash
curl http://localhost:2222/api/tts/elevenlabs/status
```
Expected: `{"configured":true,"service":"ElevenLabs"}`

### 3. Test in Browser
1. Open: http://localhost:5173
2. Open console (F12)
3. Run test code from Option 1 above

### 4. Check Usage
```bash
curl http://localhost:2222/api/tts/elevenlabs/usage
```

---

## ✅ What's Different from Browser TTS

### Before (Browser TTS)
- **Quality**: ⭐⭐⭐ (Good)
- **Consistency**: Varies by browser/OS
- **Cost**: FREE
- **Speed**: Instant (local)

### After (ElevenLabs)
- **Quality**: ⭐⭐⭐⭐⭐ (Excellent, ultra-realistic)
- **Consistency**: Same quality everywhere
- **Cost**: $0-99/month
- **Speed**: Fast (~1-2 seconds)

### Hybrid (Configured for You)
- ✅ Try ElevenLabs first
- ✅ Auto-fallback to browser if needed
- ✅ Best of both worlds!

---

## 🔧 Troubleshooting

### API Key Not Working
- Verify key in `.env`: `ELEVENLABS_API_KEY=sk_85cb...`
- Restart server after adding key
- Check: `curl localhost:2222/api/tts/elevenlabs/status`

### Quota Exceeded
- Check usage: `/api/tts/elevenlabs/usage`
- Will auto-fallback to browser TTS
- Upgrade plan or wait for monthly reset

### Audio Not Playing
- Check browser console for errors
- Verify HTTPS (required for audio autoplay)
- Try user interaction (click) before playing

### CORS Errors
- Already fixed in your .env `ALLOWED_ORIGINS`
- Restart server if just added

---

## 📁 Files Created/Modified

### New Files
- `server/elevenlabs-tts.ts`
- `client/src/hooks/useElevenLabsTTS.ts`
- `ELEVENLABS_SETUP_COMPLETE.md` (this file)

### Modified Files
- `server/routes.ts` (+170 lines - API endpoints)
- `.env` (+ ELEVENLABS_API_KEY)

---

## 🎉 You're Ready!

Your ElevenLabs integration is complete and ready to use!

### Next Steps
1. ✅ Restart your server: `yarn dev`
2. ✅ Test the API: `curl localhost:2222/api/tts/elevenlabs/status`
3. ✅ Test in browser: Use Option 1 quick test
4. ✅ Integrate into ChatWidget: Use Option 3
5. ✅ Enjoy premium voice quality! 🎙️✨

### Documentation
- `server/elevenlabs-tts.ts` - Backend service with detailed comments
- `client/src/hooks/useElevenLabsTTS.ts` - React hook with examples
- `VOICE_QUALITY_GUIDE.md` - Complete voice quality guide

---

**Made with ❤️ | Premium voice quality powered by ElevenLabs**
# Real-Time Voice Chat Integration with GetStream.io and GitHub Models

## Overview

This project integrates **GetStream.io** for real-time voice chat capabilities with **GitHub Models API** for AI-powered responses, replacing the original OpenAI integration. This provides a cost-effective solution using GitHub's free AI inference API.

## Features

✨ **Key Features:**
- 🎙️ Real-time voice chat with ultra-low latency
- 🤖 AI-powered responses using GitHub Models (gpt-4o-mini, gpt-4o, Llama, Mistral)
- 💬 Conversation history tracking
- 📊 Session statistics and monitoring
- 🔄 Streaming responses for real-time interaction
- 🎯 Voice-optimized AI prompts
- 📱 Responsive UI with React components

## Architecture

### Backend Components

1. **`server/stream-video-github.ts`**
   - Enhanced Stream Video service with GitHub Models integration
   - Manages voice call sessions and conversation history
   - Provides streaming AI responses

2. **`server/voice-chat-routes.ts`**
   - API endpoints for voice chat functionality
   - Handles credentials, connections, messaging, and session management

3. **`server/github-models.ts`**
   - GitHub Models API client
   - Supports both standard and streaming responses
   - Voice-optimized prompts

### Frontend Components

1. **`client/src/components/VoiceChat.tsx`**
   - React component for voice chat UI
   - Uses Stream Video React SDK
   - Real-time audio visualization
   - Conversation history display

## Prerequisites

Before you begin, ensure you have:

1. **Node.js** (v18 or higher)
2. **GitHub Token** with access to GitHub Models API
3. **GetStream.io Account** with API credentials

## Installation

### 1. Clone the Repository

```bash
cd /workspace/project/HTMLHeadMeta
```

### 2. Install Dependencies

```bash
npm install
```

The following key dependencies are already included in package.json:
- `@stream-io/node-sdk` - Stream backend SDK
- `@stream-io/video-react-sdk` - Stream frontend SDK
- `openai` - For OpenAI-compatible API format (used by GitHub Models)

### 3. Configure Environment Variables

Create or update your `.env` file in the project root:

```env
# GitHub Models API (Required for AI responses)
GITHUB_TOKEN=your_github_personal_access_token

# GetStream.io Credentials (Required for voice chat)
STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret

# Optional: Server Configuration
PORT=5000
NODE_ENV=development
```

#### Getting Your Credentials

**GitHub Token:**
1. Go to https://github.com/settings/tokens
2. Generate a new personal access token
3. No specific scopes needed for GitHub Models API
4. Copy the token to your `.env` file

**GetStream.io Credentials:**
1. Sign up at https://getstream.io
2. Create a new app or use existing one
3. Navigate to Dashboard → Your App → API Keys
4. Copy the API Key and Secret to your `.env` file

## API Endpoints

### Voice Chat Endpoints

#### 1. Get Credentials
```http
GET /api/voice-chat/credentials
```

Generates credentials for a new voice chat session.

**Response:**
```json
{
  "success": true,
  "credentials": {
    "apiKey": "stream_api_key",
    "token": "user_token",
    "callType": "audio_room",
    "callId": "abc123def456",
    "userId": "user-xyz789"
  }
}
```

#### 2. Connect AI Agent
```http
POST /api/voice-chat/:callType/:callId/connect
```

Connects an AI agent to an existing voice call.

**Request Body:**
```json
{
  "agentUserId": "vox-assistant"
}
```

**Response:**
```json
{
  "success": true,
  "message": "AI agent connected to call abc123def456",
  "callId": "abc123def456",
  "agentUserId": "vox-assistant"
}
```

#### 3. Process Voice Message
```http
POST /api/voice-chat/:callId/message
```

Processes a voice transcription and returns an AI response.

**Request Body:**
```json
{
  "message": "What's the weather like today?",
  "userId": "user-xyz789"
}
```

**Response:**
```json
{
  "success": true,
  "response": "I'd be happy to help! To check the weather, I'll need to know your location...",
  "callId": "abc123def456"
}
```

#### 4. Stream Voice Response
```http
POST /api/voice-chat/:callId/stream
```

Streams AI response in real-time using Server-Sent Events (SSE).

**Request Body:**
```json
{
  "message": "Tell me a story",
  "userId": "user-xyz789"
}
```

**SSE Stream:**
```
data: {"type":"connected"}

data: {"type":"chunk","content":"Once"}

data: {"type":"chunk","content":" upon"}

data: {"type":"chunk","content":" a"}

data: {"type":"chunk","content":" time"}

data: {"type":"done"}
```

#### 5. Get Session Info
```http
GET /api/voice-chat/:callId/session
```

Retrieves conversation history and statistics for a call.

**Response:**
```json
{
  "success": true,
  "session": {
    "stats": {
      "callId": "abc123def456",
      "duration": 120,
      "messageCount": 10,
      "userMessages": 5,
      "aiMessages": 5,
      "startTime": "2025-11-10T10:30:00.000Z"
    },
    "conversationHistory": [
      {
        "role": "user",
        "content": "Hello!",
        "timestamp": 1699616400000
      },
      {
        "role": "assistant",
        "content": "Hi! How can I help you today?",
        "timestamp": 1699616402000
      }
    ]
  }
}
```

#### 6. End Call
```http
DELETE /api/voice-chat/:callType/:callId
```

Ends a voice call and cleans up the session.

**Response:**
```json
{
  "success": true,
  "message": "Call abc123def456 ended successfully",
  "result": { "success": true }
}
```

#### 7. List Active Sessions
```http
GET /api/voice-chat/active
```

Lists all active voice chat sessions.

**Response:**
```json
{
  "success": true,
  "count": 2,
  "sessions": [
    {
      "callId": "abc123def456",
      "stats": {
        "duration": 120,
        "messageCount": 10
      }
    }
  ]
}
```

#### 8. Service Status
```http
GET /api/voice-chat/status
```

Checks voice chat service availability.

**Response:**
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

## Usage

### Starting the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm run build
npm start
```

The server will start on `http://localhost:5000` (or the port specified in `.env`).

### Using the Voice Chat Component

Import and use the VoiceChat component in your React application:

```tsx
import { VoiceChat } from '@/components/VoiceChat';

function App() {
  return (
    <div>
      <h1>My App</h1>
      <VoiceChat />
    </div>
  );
}
```

### User Flow

1. **Start Chat**: User clicks "Start Voice Chat"
2. **Connect**: System generates credentials and joins Stream Video call
3. **AI Agent**: AI agent powered by GitHub Models connects to the call
4. **Conversation**: User speaks, audio is transcribed and sent to AI
5. **Response**: AI generates response using GitHub Models
6. **History**: Conversation is tracked and displayed
7. **End**: User ends the call, session is cleaned up

## GitHub Models Configuration

### Available Models

The service uses the following GitHub Models:

- **gpt-4o-mini** (Primary): Fast and efficient, great for conversations
- **gpt-4o** (Fallback): Most capable model
- **meta-llama-3.1-405b-instruct** (Fallback): Meta's Llama model
- **mistral-large-2407** (Fallback): Mistral's large model

### Voice-Optimized Prompts

The system uses specialized prompts for voice mode:

```
You are Vox Assistant, a friendly voice AI. 
Respond CONVERSATIONALLY for SPOKEN delivery. 
Use short, natural sentences. 
Avoid lists, bullet points, or formatting. 
Be warm and engaging as if speaking directly to the user.
Keep responses concise and easy to understand when spoken aloud.
```

### Streaming Support

GitHub Models API supports streaming responses, enabling real-time conversation:

```typescript
// Example streaming usage
for await (const chunk of githubClient.chatStream(message, history, true)) {
  console.log(chunk); // Process each chunk as it arrives
}
```

## Integration with HTMLHeadMeta

The voice chat system is fully integrated with the HTMLHeadMeta application:

### Added Files

- `server/stream-video-github.ts` - Enhanced Stream Video service
- `server/voice-chat-routes.ts` - Voice chat API routes
- `client/src/components/VoiceChat.tsx` - React UI component

### Modified Files

- `server/routes.ts` - Added voice chat route registration

### Existing Integrations

The system works alongside existing features:
- ✅ GitHub Models for text chat
- ✅ Browser TTS for text-to-speech
- ✅ Tavily for web research
- ✅ Session management and authentication
- ✅ Monitoring and error tracking

## Troubleshooting

### Common Issues

1. **"Stream Video service not configured"**
   - Ensure `STREAM_API_KEY` and `STREAM_API_SECRET` are set in `.env`
   - Verify credentials are correct

2. **"GitHub token not configured"**
   - Ensure `GITHUB_TOKEN` is set in `.env`
   - Verify token has access to GitHub Models API

3. **Connection Failures**
   - Check network connectivity
   - Verify firewall isn't blocking WebRTC connections
   - Ensure browser has microphone permissions

4. **Audio Issues**
   - Check browser microphone permissions
   - Test microphone in browser settings
   - Try a different browser (Chrome/Edge recommended)

5. **AI Response Errors**
   - Check GitHub Models API status
   - Verify token hasn't expired
   - Check server logs for detailed errors

### Debug Mode

Enable detailed logging by setting:

```env
DEBUG=true
NODE_ENV=development
```

Check console output for detailed connection and AI response logs.

## Comparison: Original vs Enhanced Implementation

### Original (openai-tutorial-node)
- Uses OpenAI Realtime API directly
- Requires OpenAI API key (paid)
- Voice chat with OpenAI's models
- Limited to OpenAI ecosystem

### Enhanced (This Implementation)
- Uses GitHub Models API (free)
- Requires GitHub token (free for developers)
- Voice chat with multiple model options
- Integrated with existing HTMLHeadMeta features
- Conversation history tracking
- Session management
- Monitoring and analytics

## Testing

### Manual Testing

1. Start the server:
   ```bash
   npm run dev
   ```

2. Open browser to `http://localhost:5000`

3. Click "Start Voice Chat"

4. Speak into microphone

5. Verify AI response

6. Check conversation history

### API Testing

Use curl or Postman to test endpoints:

```bash
# Get credentials
curl http://localhost:5000/api/voice-chat/credentials

# Check status
curl http://localhost:5000/api/voice-chat/status

# List active sessions
curl http://localhost:5000/api/voice-chat/active
```

## Performance Considerations

- **Latency**: Stream Video provides ultra-low latency voice transmission
- **Streaming**: GitHub Models streaming enables real-time responses
- **History**: Conversation history is stored in memory (consider database for production)
- **Concurrency**: Service supports multiple simultaneous voice calls
- **Rate Limits**: GitHub Models API has rate limits (check GitHub docs)

## Security Best Practices

1. **Environment Variables**: Never commit `.env` file
2. **Token Security**: Keep GitHub token secure, rotate regularly
3. **Stream Credentials**: Generate unique tokens per user
4. **Authentication**: Use existing auth middleware for production
5. **Rate Limiting**: Implement rate limiting on voice chat endpoints
6. **Input Validation**: All user inputs are validated
7. **Session Cleanup**: Sessions are automatically cleaned up on disconnect

## Future Enhancements

- [ ] Database persistence for conversation history
- [ ] Voice activity detection (VAD) improvements
- [ ] Multiple AI personality options
- [ ] Custom voice selection
- [ ] Recording and playback
- [ ] Speech-to-text optimization
- [ ] Multi-language support
- [ ] Advanced analytics dashboard

## Support and Resources

- **GetStream.io Docs**: https://getstream.io/video/docs/
- **GitHub Models**: https://github.com/features/models
- **Stream React SDK**: https://getstream.io/video/docs/react/
- **OpenAI API Format**: https://platform.openai.com/docs/api-reference

## License

This integration follows the same license as HTMLHeadMeta project (MIT).

## Credits

- Original voice chat foundation: [GetStream OpenAI Tutorial](https://github.com/GetStream/openai-tutorial-react)
- AI Integration: GitHub Models API
- Voice Infrastructure: GetStream.io Video SDK

---

**Note**: This is a development implementation. For production use, consider:
- Database persistence
- Advanced error handling
- Comprehensive logging
- Load balancing
- CDN integration
- Monitoring and alerting

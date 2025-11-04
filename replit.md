# Vox Chat Assistant

A beautiful voice and text chat assistant application with real-time voice-to-voice conversation capabilities, powered by AI through GitHub Models.

## Project Overview

Vox Assistant is a modern chat application that seamlessly combines text and voice interactions. Users can type messages or speak naturally, and the AI assistant responds with intelligent, context-aware answers. In voice mode, the assistant speaks its responses back, creating a natural conversation flow.

## Key Features

### 🎙️ Voice-to-Voice Conversations
- **Speech Recognition**: Uses Web Speech API for accurate speech-to-text
- **Text-to-Speech**: AI responses are automatically spoken in voice mode
- **Auto-Send**: Voice messages are automatically sent for seamless conversation
- **Visual Feedback**: Animated voice visualizations and speaking indicators

### 💬 Chat Interface
- **Floating Widget**: Accessible chat widget in bottom-right corner
- **Beautiful UI**: Modern design with smooth animations and transitions
- **Message History**: Persistent conversation context
- **Typing Indicators**: Visual feedback during AI processing

### 🌓 Dark Mode
- **Theme Toggle**: Switch between light and dark themes
- **Persistent**: Theme choice saved in localStorage
- **Smooth Transitions**: Beautiful animations between modes

### 🤖 AI-Powered Responses
- **GitHub Models Integration**: Uses GitHub's free AI inference API
- **Context-Aware**: Maintains conversation history for better responses
- **Error Handling**: Graceful degradation with helpful error messages

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **TanStack Query** (React Query v5) for state management
- **Wouter** for routing
- **Shadcn UI** components
- **Lucide React** icons
- **Web Speech API** for voice features

### Backend
- **Express.js** with TypeScript
- **GitHub Models API** for AI responses
- **In-memory storage** for message persistence
- **Zod** for validation

### Design System
- **Typography**: Inter (body), Space Grotesk (headings)
- **Colors**: Blue primary theme with dark mode support
- **Animations**: Fade-in, slide-up, wave, bounce-gentle
- **Spacing**: Consistent 4px-based spacing system

## Architecture

### Data Models
- **Messages**: `{ id, role, content, timestamp }`
  - Roles: `user` | `assistant`
  - Stored in memory with conversation context

### API Endpoints
- `GET /api/messages` - Fetch conversation history
- `POST /api/messages` - Send message and get AI response
- `DELETE /api/messages` - Clear conversation

### Voice Features
- **Speech Recognition**: Browser's SpeechRecognition API
- **Speech Synthesis**: Browser's SpeechSynthesis API
- **Auto-activation**: Voice input starts automatically in voice mode
- **Smart Speaking**: Only speaks new AI responses, not replays

## Setup Instructions

### Prerequisites
- Node.js 20+
- GitHub Personal Access Token with `models` scope

### Environment Variables
```bash
GITHUB_TOKEN=your_github_token_here
SESSION_SECRET=auto_generated
```

### Getting a GitHub Token
1. Go to https://github.com/settings/tokens
2. Generate new token (classic)
3. Check the **"models"** scope
4. Copy and set as GITHUB_TOKEN

### Running the Application
```bash
npm install
npm run dev
```

The application will be available at http://localhost:5000

## User Guide

### Starting a Conversation
1. Click the floating chat button (bottom-right)
2. Type a message or click the microphone to speak
3. Press Enter or click Send
4. The AI will respond with intelligent answers

### Using Voice Mode
1. Open the chat widget
2. Click "Voice Mode" button
3. Click the microphone button
4. Speak your message clearly
5. The AI will respond with both text AND voice
6. Continue the conversation naturally

### Voice Controls
- **Mic Button**: Start/stop listening
- **Stop Speaking**: Click the speaker icon in header
- **Text Mode**: Switch back to text-only
- **Auto-Send**: Messages send automatically in voice mode

### Dark Mode
- Click the moon/sun icon in top-right
- Theme persists across sessions
- Smooth transitions between modes

## Recent Changes

### November 4, 2025 - Voice-to-Voice Enhancement
- ✅ Added text-to-speech for AI responses
- ✅ Implemented auto-send in voice mode
- ✅ Added speaking indicators and controls
- ✅ Enhanced voice visualization
- ✅ Improved error handling and user feedback
- ✅ Created comprehensive voice features documentation

### Initial Release
- ✅ Landing page with feature cards
- ✅ Floating chat widget
- ✅ Voice input (speech-to-text)
- ✅ GitHub Models AI integration
- ✅ Dark mode support
- ✅ Responsive design

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatWidget.tsx       # Main chat interface
│   │   │   ├── ChatMessage.tsx      # Message bubble component
│   │   │   ├── VoiceVisualization.tsx # Voice animation
│   │   │   ├── ThemeToggle.tsx      # Dark mode toggle
│   │   │   └── ui/                  # Shadcn components
│   │   ├── hooks/
│   │   │   ├── useSpeechSynthesis.ts # Text-to-speech hook
│   │   │   └── use-toast.ts         # Toast notifications
│   │   ├── pages/
│   │   │   ├── home.tsx            # Landing page
│   │   │   └── not-found.tsx       # 404 page
│   │   ├── App.tsx                 # Main app component
│   │   └── index.css               # Global styles
│   └── index.html                  # HTML template
├── server/
│   ├── routes.ts                   # API routes
│   ├── storage.ts                  # In-memory storage
│   ├── github-models.ts            # AI integration
│   └── index.ts                    # Server entry
├── shared/
│   └── schema.ts                   # Shared TypeScript types
├── design_guidelines.md            # UI/UX design system
├── VOICE_FEATURES.md              # Voice features documentation
└── tailwind.config.ts             # Tailwind configuration
```

## Browser Compatibility

### Speech Recognition (Voice Input)
- ✅ Chrome/Edge (Excellent)
- ✅ Safari (Good)
- ⚠️ Firefox (Limited)

### Speech Synthesis (Voice Output)
- ✅ All modern browsers
- ✅ Multiple voice options
- ✅ Cross-platform support

## Troubleshooting

### AI Not Responding
- Ensure GITHUB_TOKEN is set correctly
- Check token has `models` scope
- Verify token hasn't expired

### Voice Input Not Working
- Grant microphone permissions
- Use Chrome or Edge for best results
- Check microphone is connected

### Voice Output Not Working
- Check device volume
- Ensure browser supports speech synthesis
- Try refreshing the page

## Development Notes

### Design Guidelines
All UI implementations follow `design_guidelines.md`:
- Material Design patterns
- Consistent spacing (p-4, p-6, gap-4)
- Blue gradient header (from-primary to-primary)
- Shadow-based elevation
- Smooth animations and transitions

### Code Conventions
- TypeScript for type safety
- React Query for data fetching
- Zod for validation
- Modular component structure
- Clear separation of concerns

### Performance
- In-memory storage for fast access
- Optimistic UI updates
- Smooth animations with CSS
- Lazy loading where appropriate

## Future Enhancements

### Planned Features
- [ ] Conversation export/sharing
- [ ] Multi-language support
- [ ] Custom voice selection
- [ ] Voice activity detection (hands-free)
- [ ] Conversation persistence (database)
- [ ] User authentication
- [ ] Human-in-loop escalation

### Potential Improvements
- Streaming AI responses
- WebSocket for real-time updates
- Voice command shortcuts
- Custom wake words
- Offline voice processing

## Contributing

This is a Replit project. Key areas for contribution:
- UI/UX enhancements
- Voice feature improvements
- Additional AI capabilities
- Performance optimizations

## License

This project is built for demonstration purposes on Replit.

## Support

For issues or questions:
- Check `VOICE_FEATURES.md` for voice-specific help
- Review `design_guidelines.md` for UI guidelines
- Check browser console for errors
- Verify environment variables are set

---

**Built with ❤️ on Replit using React, TypeScript, and GitHub Models**

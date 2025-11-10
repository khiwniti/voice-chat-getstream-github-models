# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Vox Chat Assistant** is a voice-enabled AI chat application built with React, TypeScript, Express, and GitHub Models API. It combines text and voice interactions with Web Speech API integration for speech-to-text and text-to-speech capabilities.

## Development Commands

### Running the Application
```bash
npm run dev          # Start development server (client + server on port 5000)
npm run build        # Build production bundle (client + server)
npm start            # Run production build
npm run check        # TypeScript type checking (no emit)
```

### Database Operations
```bash
npm run db:push      # Push Drizzle schema changes to database
```

**Note**: Currently uses in-memory storage via `MemStorage` class. Database schema exists in `shared/schema.ts` but PostgreSQL connection is not active. The app functions without a database.

### Environment Variables Required
- `GITHUB_TOKEN` - GitHub Personal Access Token with `models` scope for AI responses
- `DATABASE_URL` - PostgreSQL connection (schema defined but not actively used)
- `PORT` - Server port (defaults to 5000, firewalled otherwise)

## Architecture

### Monorepo Structure
```
client/          # Vite + React frontend
  src/
    components/  # React components (ChatWidget, ChatMessage, etc.)
    hooks/       # Custom hooks (useSpeechSynthesis, use-toast)
    pages/       # Route pages (home, not-found)
    lib/         # Utilities (queryClient, utils)
server/          # Express backend
  index.ts       # Server entry point with middleware
  routes.ts      # API route handlers with mode-aware processing
  github-models.ts  # AI client with voice-optimized prompts
  storage.ts     # In-memory storage with mode tracking
  vite.ts        # Vite dev server integration
shared/          # Shared TypeScript types and schemas
  schema.ts      # Drizzle ORM schemas, Zod validators with inputMode/outputMode
```

### Path Aliases
- `@/*` → `client/src/*`
- `@shared/*` → `shared/*`
- `@assets/*` → `attached_assets/*`

### Key Technology Decisions

**Frontend Stack:**
- **React 18** with TypeScript for type safety
- **Wouter** for lightweight routing (not React Router)
- **TanStack Query v5** for server state management
- **Shadcn UI** components with Radix UI primitives
- **Tailwind CSS** v3 for styling (not v4)
- **Web Speech API** for voice input/output (browser-native)

**Backend Stack:**
- **Express.js** with custom HTTP server creation
- **In-memory storage** (Map-based) - no active database connection
- **GitHub Models API** at `models.inference.ai.azure.com` endpoint
- **Zod** for request validation

**Design System:**
- Primary font: **Inter** (400, 500, 600, 700) for UI and messages
- Accent font: **Space Grotesk** (600, 700) for main headings only
- Blue gradient theme: `from-blue-500 to-blue-600`
- Material Design patterns with Linear-inspired spacing
- Dark mode support via `next-themes` package
- Reference `design_guidelines.md` for component specifications

## API Architecture

### Endpoints
- `GET /api/messages` - Retrieve all messages from memory
- `POST /api/messages` - Send user message, get AI response, returns both
- `DELETE /api/messages` - Clear all messages from memory

### Message Flow
1. User sends message via POST → stored with UUID + timestamp + **mode tracking (inputMode/outputMode)**
2. Conversation history (last 10 messages) passed to GitHub Models API
3. AI response generated with **mode-aware system prompt** (voice vs text optimized)
4. Response stored with matching mode and both user + assistant messages returned
5. Frontend React Query handles optimistic updates and voice/text rendering

### Error Handling
- `TOKEN_NOT_CONFIGURED` (503) - GITHUB_TOKEN missing
- `AI_ERROR` (500) - GitHub Models API failures
- Zod validation errors (400) - Invalid message format

## Voice Features Architecture

### Voice/Text Mode Separation (NEW - 2025)
**Complete architectural separation of interaction modes**:
- **Voice Mode**: Hides text input entirely, shows large "Tap to Speak" button, AI generates conversational responses optimized for speech
- **Text Mode**: Traditional text input with keyboard support, AI generates formatted text responses
- **Mode Tracking**: All messages track `inputMode` and `outputMode` for analytics and context preservation
- **Voice Indicators**: Visual badges on messages to distinguish voice vs text interactions

### Speech Recognition (Input)
- Uses browser's `SpeechRecognition` API
- Non-continuous mode (stops after each phrase)
- Language: `en-US`
- **Mode-aware**: Auto-send in voice mode, manual send in text mode
- Visual feedback via `VoiceVisualization` component (7 animated bars)

### Speech Synthesis (Output)
- Custom hook: `useSpeechSynthesis` at `client/src/hooks/useSpeechSynthesis.ts`
- Auto-selects best English voice from browser
- **Voice Mode Only**: Speaks assistant messages automatically in voice mode
- Rate: 1.0, Pitch: 1.0, Volume: 1.0
- Stop control in chat header when speaking

### Voice Mode State Management
- `isVoiceMode` boolean controls UI rendering (voice-only vs text input)
- `isSpeaking` from hook triggers UI indicators
- Stop speaking cancels current utterance
- Mode switches preserved during conversation
- **Enforcement**: Text input completely removed in voice mode (not just disabled)

### AI Prompt Optimization
**Text Mode System Prompt**:
> "You are Vox Assistant, a helpful and friendly AI assistant. Provide clear, concise, and helpful responses. Be conversational and engaging."

**Voice Mode System Prompt** (NEW):
> "You are Vox Assistant, a friendly voice AI. Respond CONVERSATIONALLY for SPOKEN delivery. Use short, natural sentences. Avoid lists, bullet points, or formatting. Be warm and engaging as if speaking directly to the user in a natural conversation."

**See `VOICE_TEXT_SEPARATION.md` for complete implementation details.**

## Component Architecture

### ChatWidget (`client/src/components/ChatWidget.tsx`)
Main orchestrator component containing:
- Message list rendering with scroll management
- Input area with text/voice mode toggle
- Voice recording visualization
- Speech synthesis integration
- React Query mutations for message sending
- WebSocket-ready structure (not currently active)

### Core Components
- **ChatMessage** - Message bubble with role-based styling (user: blue-500, assistant: white)
- **VoiceVisualization** - Animated wave bars during recording
- **ThemeToggle** - Dark mode switcher (persisted via localStorage)
- **UI components** - Shadcn/Radix primitives in `components/ui/`

### State Management Patterns
- **TanStack Query** for server state (messages, mutations)
- **React hooks** for local state (voice mode, recording status)
- **Browser APIs** for voice state (speechSynthesis, recognition)
- No Redux, Zustand, or other global state library

## Development Patterns

### Type Safety
- All API requests validated with Zod schemas from `shared/schema.ts`
- Drizzle schema provides type inference: `Message`, `InsertMessage`
- Strict TypeScript config with `allowImportingTsExtensions`

### Styling Conventions
- Tailwind utility classes following design_guidelines.md specifications
- Spacing: `p-4`, `p-6`, `gap-4`, `gap-6`, `gap-8`
- Shadows: `shadow-sm` (messages), `shadow-lg` (cards), `shadow-2xl` (FAB)
- Rounded corners: `rounded-lg` consistently
- Transitions: `transition-all duration-300` for smooth animations

### Server-Side Rendering
- Vite dev server in development mode
- Static file serving in production from `dist/public`
- Single port architecture (5000) - client and API on same port
- No SSR - pure SPA architecture

## Design Guidelines Integration

All UI components MUST follow specifications in `design_guidelines.md`:
- Hero section: Centered, text-focused, no hero image
- Feature cards: 3-column grid with hover lift effects
- Chat widget: Fixed `w-96 h-[600px]` dimensions
- Message bubbles: `max-w-[80%]` with role-based alignment
- Colors: Blue primary (`blue-500`), gray backgrounds (`gray-50`, `gray-100`)
- Animations: Only for state communication (no decorative effects)

## Voice Features Documentation

Complete voice implementation details in `VOICE_FEATURES.md`:
- Browser compatibility matrix
- Troubleshooting guide
- Privacy and security notes
- Technical API specifications

## Testing Notes

**No test suite currently configured.**

To add testing:
- Consider Vitest for unit tests (Vite-native)
- Playwright for E2E (already has browser voice API)
- Mock Web Speech API for voice feature tests

## Known Limitations

1. **In-Memory Storage**: Messages lost on server restart (mode information persists only during session)
2. **No Authentication**: Open endpoint, no user sessions
3. **No Database Connection**: Schema defined but not used (including mode fields)
4. **Voice Browser Support**: Limited in Firefox, best in Chrome/Edge
5. **Single Conversation**: No multi-conversation or export support (mode tracking available but not exported)
6. **GitHub Token Required**: AI features completely disabled without valid token

## Future Enhancement Areas (from replit.md)

- Conversation persistence (activate PostgreSQL schema)
- Multi-language voice support
- Custom voice selection UI
- Voice activity detection (hands-free mode)
- WebSocket for streaming AI responses
- User authentication system
- Conversation export/sharing

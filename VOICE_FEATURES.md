# Voice-to-Voice Conversation Features

## Overview
Vox Assistant now supports real-time voice-to-voice conversations, allowing you to have natural spoken conversations with the AI assistant.

## How It Works

### Voice Input (Speech-to-Text)
- Uses the browser's Web Speech API for speech recognition
- Supports continuous listening in voice mode
- Automatically transcribes your speech to text
- Works in Chrome, Edge, Safari, and other modern browsers

### Voice Output (Text-to-Speech)
- Converts AI responses to natural-sounding speech
- Automatically speaks responses when in Voice Mode
- Uses high-quality system voices when available
- Can be paused or stopped at any time

## Using Voice Mode

### Activating Voice Mode
1. Open the chat widget (click the floating button in bottom-right)
2. Click the **"Voice Mode"** button at the bottom of the chat
3. You'll see a confirmation that voice mode is activated

### Having a Voice Conversation
1. Click the microphone button (or it will auto-activate in voice mode)
2. Speak your message clearly
3. The system will:
   - Transcribe your speech to text
   - Send it to the AI
   - Receive the AI response
   - Automatically speak the response back to you

### Controls
- **Microphone Button**: Click to start/stop listening
- **Stop Speaking Button**: Appears when AI is speaking (in header)
- **Text Mode Button**: Switch back to text-only mode
- **Voice Mode Button**: Enable voice-to-voice conversations

## Visual Indicators

### Status Indicators
- **Green Dot**: Assistant is ready
- **Pulsing Green Dot**: AI is currently speaking
- **Status Text**: Shows "Listening...", "Speaking...", or "Always here to help"

### Animations
- **Voice Visualization**: Animated bars when listening to your voice
- **Speaking Indicator**: Pulsing speaker icon when AI is talking
- **Loading State**: "Thinking..." message while processing

## Features

### Auto-Send in Voice Mode
When voice mode is active, your transcribed speech is automatically sent to the AI without needing to click send.

### Interruption Support
You can interrupt the AI's speech at any time by:
- Clicking the stop speaking button (X with speaker icon)
- Starting a new voice input
- Switching to text mode

### Smart Message Handling
- Only speaks NEW assistant messages (won't repeat old ones)
- Skips the welcome message in voice mode
- Maintains conversation context

## Browser Compatibility

### Speech Recognition (Input)
✅ Chrome/Edge (Excellent)
✅ Safari (Good)
⚠️ Firefox (Limited - requires flag)

### Speech Synthesis (Output)
✅ All modern browsers
✅ Multiple voice options
✅ Adjustable speech rate and pitch

## Tips for Best Experience

### For Voice Input
- Speak clearly and at a normal pace
- Reduce background noise
- Use headphones to prevent echo
- Allow microphone permissions when prompted

### For Voice Output
- Your device volume should be at comfortable level
- Use headphones for privacy
- Different browsers may have different voice quality
- Some browsers offer multiple voice options

## Troubleshooting

### Voice Input Not Working
- Check browser permissions for microphone
- Ensure you're using a supported browser (Chrome/Edge recommended)
- Check that your microphone is properly connected
- Try refreshing the page

### Voice Output Not Working
- Check device volume settings
- Ensure browser supports speech synthesis
- Try a different browser if issues persist
- Check browser console for any errors

### Audio Feedback/Echo
- Use headphones instead of speakers
- Adjust microphone sensitivity in system settings
- Ensure only one audio output is active

## Technical Details

### Speech Recognition
- API: Web Speech API (SpeechRecognition)
- Language: English (en-US)
- Mode: Non-continuous (stops after each phrase)
- Interim Results: Disabled (waits for complete phrase)

### Speech Synthesis
- API: Web Speech API (SpeechSynthesis)
- Voice: Auto-selects best English voice
- Rate: 1.0 (normal speed)
- Pitch: 1.0 (normal pitch)
- Volume: 1.0 (maximum)

## Privacy & Security

- All voice processing happens in your browser
- No audio is recorded or stored
- Voice data is only converted to text for AI processing
- Text conversations follow standard chat privacy

## Future Enhancements

Potential future improvements:
- Voice activity detection (hands-free mode)
- Multi-language support
- Custom voice selection
- Speech rate controls
- Wake word activation
- Offline voice processing

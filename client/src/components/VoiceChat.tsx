import React, { useState, useEffect, useRef } from 'react';
import {
  StreamVideo,
  StreamCall,
  StreamVideoClient,
  Call,
  useCallStateHooks,
  ParticipantsAudio,
  StreamTheme,
  ToggleAudioPublishingButton,
  CancelCallButton,
  useCall,
} from '@stream-io/video-react-sdk';
import '@stream-io/video-react-sdk/dist/css/styles.css';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { Loader2, Mic, MicOff, Phone, PhoneOff } from 'lucide-react';

interface VoiceCallCredentials {
  apiKey: string;
  token: string;
  callType: string;
  callId: string;
  userId: string;
}

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

/**
 * Voice Chat Component
 * Real-time voice chat with AI using GetStream.io and GitHub Models
 */
export function VoiceChat() {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'connected' | 'error'>('idle');
  const [client, setClient] = useState<StreamVideoClient | null>(null);
  const [call, setCall] = useState<Call | null>(null);
  const [credentials, setCredentials] = useState<VoiceCallCredentials | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [conversation, setConversation] = useState<ConversationMessage[]>([]);
  const [isListening, setIsListening] = useState(false);

  /**
   * Initialize voice chat session
   */
  const startVoiceChat = async () => {
    try {
      setStatus('connecting');
      setErrorMessage('');

      // Step 1: Get credentials from backend
      console.log('🔐 Requesting credentials...');
      const credsResponse = await fetch('/api/voice-chat/credentials');
      
      if (!credsResponse.ok) {
        throw new Error('Failed to get credentials');
      }

      const { credentials: creds } = await credsResponse.json();
      setCredentials(creds);
      console.log('✅ Credentials received:', creds.callId);

      // Step 2: Initialize Stream Video client
      console.log('📹 Initializing Stream Video client...');
      const videoClient = new StreamVideoClient({
        apiKey: creds.apiKey,
        user: {
          id: creds.userId,
          name: 'User',
        },
        token: creds.token,
      });

      setClient(videoClient);

      // Step 3: Join the call
      console.log('📞 Joining call...');
      const videoCall = videoClient.call(creds.callType, creds.callId);
      
      await videoCall.join({
        create: true,
        data: {
          members: [{ user_id: creds.userId }],
          settings_override: {
            audio: {
              mic_default_on: true,
              default_device: 'speaker',
            },
          },
        },
      });

      setCall(videoCall);
      console.log('✅ Joined call successfully');

      // Step 4: Connect AI agent to the call
      console.log('🤖 Connecting AI agent...');
      const connectResponse = await fetch(
        `/api/voice-chat/${creds.callType}/${creds.callId}/connect`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ agentUserId: 'vox-assistant' }),
        }
      );

      if (!connectResponse.ok) {
        throw new Error('Failed to connect AI agent');
      }

      console.log('✅ AI agent connected');
      setStatus('connected');
      setIsListening(true);

    } catch (error) {
      console.error('❌ Error starting voice chat:', error);
      setErrorMessage(error instanceof Error ? error.message : 'Failed to start voice chat');
      setStatus('error');
      
      // Clean up on error
      if (call) {
        await call.leave();
      }
      if (client) {
        await client.disconnectUser();
      }
      setCall(null);
      setClient(null);
    }
  };

  /**
   * End voice chat session
   */
  const endVoiceChat = async () => {
    try {
      if (credentials) {
        // End the call on the backend
        await fetch(
          `/api/voice-chat/${credentials.callType}/${credentials.callId}`,
          { method: 'DELETE' }
        );
      }

      if (call) {
        await call.leave();
        await call.endCall();
      }

      if (client) {
        await client.disconnectUser();
      }

      setStatus('idle');
      setCall(null);
      setClient(null);
      setCredentials(null);
      setConversation([]);
      setIsListening(false);
      console.log('✅ Voice chat ended');
    } catch (error) {
      console.error('❌ Error ending voice chat:', error);
      setStatus('idle');
    }
  };

  /**
   * Load conversation history
   */
  useEffect(() => {
    if (status === 'connected' && credentials) {
      const loadHistory = async () => {
        try {
          const response = await fetch(
            `/api/voice-chat/${credentials.callId}/session`
          );
          
          if (response.ok) {
            const data = await response.json();
            setConversation(data.session.conversationHistory || []);
          }
        } catch (error) {
          console.error('Error loading conversation history:', error);
        }
      };

      // Load history every 5 seconds when connected
      loadHistory();
      const interval = setInterval(loadHistory, 5000);
      
      return () => clearInterval(interval);
    }
  }, [status, credentials]);

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-4">
      <Card className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">🎙️ Real-Time Voice Chat</h2>
            <div className="flex items-center gap-2">
              {status === 'connected' && (
                <span className="flex items-center gap-2 text-green-600">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  Connected
                </span>
              )}
            </div>
          </div>

          <p className="text-gray-600">
            Have a natural conversation with Vox Assistant using voice. Powered by GetStream.io and GitHub Models.
          </p>

          {/* Status and Controls */}
          <div className="flex flex-col items-center gap-4">
            {status === 'idle' && (
              <Button
                onClick={startVoiceChat}
                size="lg"
                className="w-full max-w-md"
              >
                <Phone className="mr-2 h-5 w-5" />
                Start Voice Chat
              </Button>
            )}

            {status === 'connecting' && (
              <div className="flex items-center gap-2 text-blue-600">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>Connecting to voice chat...</span>
              </div>
            )}

            {status === 'error' && (
              <div className="w-full max-w-md">
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                  <p className="font-medium">Failed to start voice chat</p>
                  <p className="text-sm mt-1">{errorMessage}</p>
                </div>
                <Button
                  onClick={() => setStatus('idle')}
                  variant="outline"
                  className="w-full mt-4"
                >
                  Try Again
                </Button>
              </div>
            )}

            {status === 'connected' && client && call && (
              <div className="w-full">
                <StreamVideo client={client}>
                  <StreamCall call={call}>
                    <VoiceCallUI onEnd={endVoiceChat} isListening={isListening} />
                  </StreamCall>
                </StreamVideo>
              </div>
            )}
          </div>
        </div>
      </Card>

      {/* Conversation History */}
      {status === 'connected' && conversation.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Conversation</h3>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {conversation.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg p-3 ${
                    msg.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-100 text-gray-900'
                  }`}
                >
                  <p className="text-sm font-medium mb-1">
                    {msg.role === 'user' ? 'You' : 'Vox Assistant'}
                  </p>
                  <p>{msg.content}</p>
                  <p className="text-xs opacity-70 mt-1">
                    {new Date(msg.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

/**
 * Voice Call UI Controls
 */
function VoiceCallUI({ onEnd, isListening }: { onEnd: () => void; isListening: boolean }) {
  const call = useCall();
  const { useParticipants } = useCallStateHooks();
  const participants = useParticipants();
  const [isMuted, setIsMuted] = useState(false);

  const toggleMute = async () => {
    if (!call) return;
    
    if (isMuted) {
      await call.microphone.enable();
    } else {
      await call.microphone.disable();
    }
    setIsMuted(!isMuted);
  };

  return (
    <StreamTheme>
      <div className="space-y-4">
        {/* Audio output */}
        <ParticipantsAudio participants={participants} />

        {/* Microphone indicator */}
        <div className="flex items-center justify-center">
          <div className={`relative ${isListening && !isMuted ? 'animate-pulse' : ''}`}>
            {isMuted ? (
              <MicOff className="h-16 w-16 text-red-500" />
            ) : (
              <Mic className="h-16 w-16 text-green-500" />
            )}
            {isListening && !isMuted && (
              <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-ping" />
            )}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4">
          <Button
            onClick={toggleMute}
            variant={isMuted ? 'destructive' : 'default'}
            size="lg"
          >
            {isMuted ? <MicOff className="mr-2 h-5 w-5" /> : <Mic className="mr-2 h-5 w-5" />}
            {isMuted ? 'Unmute' : 'Mute'}
          </Button>

          <Button
            onClick={onEnd}
            variant="destructive"
            size="lg"
          >
            <PhoneOff className="mr-2 h-5 w-5" />
            End Call
          </Button>
        </div>

        {/* Participants info */}
        <div className="text-center text-sm text-gray-600">
          {participants.length} participant(s) in call
        </div>
      </div>
    </StreamTheme>
  );
}

export default VoiceChat;

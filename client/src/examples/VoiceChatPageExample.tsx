import React from 'react';
import { VoiceChat } from '../components/VoiceChat';

/**
 * Example: Voice Chat Page
 * 
 * This is a simple example showing how to integrate the VoiceChat component
 * into your application.
 */

export default function VoiceChatPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="text-center py-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            🎙️ Voice Chat with AI
          </h1>
          <p className="text-lg text-gray-600">
            Have a natural conversation with Vox Assistant using voice
          </p>
        </header>

        {/* Voice Chat Component */}
        <VoiceChat />

        {/* Footer */}
        <footer className="text-center py-6 text-sm text-gray-500">
          <p>
            Real-time voice chat powered by GetStream.io and GitHub Models API
          </p>
        </footer>
      </div>
    </div>
  );
}

import type { Express } from 'express';
import { streamVideoGitHubService } from './stream-video-github.js';

/**
 * Voice Chat API Routes with GitHub Models Integration
 * Provides endpoints for real-time voice chat powered by GetStream.io and GitHub Models
 */
export function registerVoiceChatRoutes(app: Express) {
  console.log('📞 Registering voice chat routes...');

  /**
   * GET /api/voice-chat/credentials
   * Generate credentials for a new voice chat session
   */
  app.get('/api/voice-chat/credentials', async (req, res) => {
    try {
      if (!streamVideoGitHubService.isAvailable()) {
        return res.status(503).json({
          error: 'Voice chat service not available',
          message: 'Stream API credentials not configured',
        });
      }

      const userId = req.query.userId as string | undefined;
      const credentials = await streamVideoGitHubService.generateCallCredentials(userId);

      console.log(`✅ Generated voice chat credentials for user: ${credentials.userId}`);

      res.json({
        success: true,
        credentials,
      });
    } catch (error) {
      console.error('❌ Error generating credentials:', error);
      res.status(500).json({
        error: 'Failed to generate credentials',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * POST /api/voice-chat/:callType/:callId/connect
   * Connect AI agent to an existing voice call
   */
  app.post('/api/voice-chat/:callType/:callId/connect', async (req, res) => {
    try {
      const { callType, callId } = req.params;
      const { agentUserId = 'vox-assistant' } = req.body;

      if (!streamVideoGitHubService.isAvailable()) {
        return res.status(503).json({
          error: 'Voice chat service not available',
        });
      }

      const result = await streamVideoGitHubService.connectAIAgent(
        callType,
        callId,
        agentUserId
      );

      res.json({
        success: true,
        message: `AI agent connected to call ${callId}`,
        callId,
        agentUserId,
      });
    } catch (error) {
      console.error('❌ Error connecting AI agent:', error);
      res.status(500).json({
        error: 'Failed to connect AI agent',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * POST /api/voice-chat/:callId/message
   * Process voice message and get AI response
   */
  app.post('/api/voice-chat/:callId/message', async (req, res) => {
    try {
      const { callId } = req.params;
      const { message, userId } = req.body;

      if (!message || !userId) {
        return res.status(400).json({
          error: 'Missing required fields',
          required: ['message', 'userId'],
        });
      }

      const response = await streamVideoGitHubService.processVoiceMessage(
        callId,
        message,
        userId
      );

      res.json({
        success: true,
        response,
        callId,
      });
    } catch (error) {
      console.error('❌ Error processing voice message:', error);
      res.status(500).json({
        error: 'Failed to process message',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * POST /api/voice-chat/:callId/stream
   * Stream AI response in real-time (Server-Sent Events)
   */
  app.post('/api/voice-chat/:callId/stream', async (req, res) => {
    try {
      const { callId } = req.params;
      const { message, userId } = req.body;

      if (!message || !userId) {
        return res.status(400).json({
          error: 'Missing required fields',
          required: ['message', 'userId'],
        });
      }

      // Set up SSE headers
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      // Send initial connection message
      res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`);

      // Stream the response
      try {
        for await (const chunk of streamVideoGitHubService.streamVoiceResponse(
          callId,
          message,
          userId
        )) {
          res.write(`data: ${JSON.stringify({ type: 'chunk', content: chunk })}\n\n`);
        }

        // Send completion message
        res.write(`data: ${JSON.stringify({ type: 'done' })}\n\n`);
        res.end();
      } catch (streamError) {
        console.error('❌ Error in streaming:', streamError);
        res.write(`data: ${JSON.stringify({ 
          type: 'error', 
          message: streamError instanceof Error ? streamError.message : 'Unknown error' 
        })}\n\n`);
        res.end();
      }
    } catch (error) {
      console.error('❌ Error setting up stream:', error);
      if (!res.headersSent) {
        res.status(500).json({
          error: 'Failed to setup stream',
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }
  });

  /**
   * GET /api/voice-chat/:callId/session
   * Get conversation history and stats for a call
   */
  app.get('/api/voice-chat/:callId/session', async (req, res) => {
    try {
      const { callId } = req.params;
      const session = streamVideoGitHubService.getCallSession(callId);

      if (!session) {
        return res.status(404).json({
          error: 'Session not found',
          message: `No active session for call ${callId}`,
        });
      }

      res.json({
        success: true,
        session: {
          stats: session.getStats(),
          conversationHistory: session.getConversationHistory(),
        },
      });
    } catch (error) {
      console.error('❌ Error getting session:', error);
      res.status(500).json({
        error: 'Failed to get session',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * DELETE /api/voice-chat/:callType/:callId
   * End a voice call
   */
  app.delete('/api/voice-chat/:callType/:callId', async (req, res) => {
    try {
      const { callType, callId } = req.params;

      const result = await streamVideoGitHubService.endCall(callType, callId);

      res.json({
        success: true,
        message: `Call ${callId} ended successfully`,
        result,
      });
    } catch (error) {
      console.error('❌ Error ending call:', error);
      res.status(500).json({
        error: 'Failed to end call',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * GET /api/voice-chat/active
   * List all active voice chat sessions
   */
  app.get('/api/voice-chat/active', async (req, res) => {
    try {
      const sessions = streamVideoGitHubService.getActiveSessions();
      const activeSessions = Array.from(sessions.values()).map(session => ({
        callId: session.getCallId(),
        stats: session.getStats(),
      }));

      res.json({
        success: true,
        count: activeSessions.length,
        sessions: activeSessions,
      });
    } catch (error) {
      console.error('❌ Error listing active sessions:', error);
      res.status(500).json({
        error: 'Failed to list sessions',
        message: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  /**
   * GET /api/voice-chat/status
   * Check voice chat service status
   */
  app.get('/api/voice-chat/status', (req, res) => {
    const isAvailable = streamVideoGitHubService.isAvailable();
    
    res.json({
      available: isAvailable,
      service: 'Stream Video with GitHub Models',
      features: {
        realTimeVoice: isAvailable,
        aiResponses: true,
        conversationHistory: true,
        streaming: true,
      },
    });
  });

  console.log('✅ Voice chat routes registered successfully');
  console.log('📍 Endpoints:');
  console.log('   GET    /api/voice-chat/credentials');
  console.log('   POST   /api/voice-chat/:callType/:callId/connect');
  console.log('   POST   /api/voice-chat/:callId/message');
  console.log('   POST   /api/voice-chat/:callId/stream');
  console.log('   GET    /api/voice-chat/:callId/session');
  console.log('   DELETE /api/voice-chat/:callType/:callId');
  console.log('   GET    /api/voice-chat/active');
  console.log('   GET    /api/voice-chat/status');
}

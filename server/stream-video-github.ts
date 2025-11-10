import { StreamClient } from '@stream-io/node-sdk';
import crypto from 'crypto';
import { GitHubModelsClient } from './github-models.js';

interface StreamCallCredentials {
  apiKey: string;
  token: string;
  callType: string;
  callId: string;
  userId: string;
}

interface VoiceMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

/**
 * Enhanced Stream Video Service with GitHub Models integration
 * Provides real-time voice chat with AI using GetStream.io and GitHub Models API
 */
export class StreamVideoGitHubService {
  private client: StreamClient;
  private githubClient: GitHubModelsClient;
  private apiKey: string;
  private activeCalls: Map<string, VoiceCallSession> = new Map();

  constructor() {
    this.apiKey = process.env.STREAM_API_KEY || '';
    const apiSecret = process.env.STREAM_API_SECRET || '';

    if (!this.apiKey || !apiSecret) {
      console.warn('⚠️ Stream API credentials not configured. Stream Video features will be disabled.');
      this.client = null as any;
      return;
    }

    try {
      this.client = new StreamClient(this.apiKey, apiSecret);
      this.githubClient = new GitHubModelsClient();
      console.log('✅ Stream Video GitHub Service initialized');
      console.log('🤖 Using GitHub Models API for AI responses');
    } catch (error) {
      console.error('❌ Failed to initialize Stream Video GitHub Service:', error);
      this.client = null as any;
    }
  }

  /**
   * Check if Stream Video service is available
   */
  isAvailable(): boolean {
    return !!this.client && !!this.apiKey;
  }

  /**
   * Generate credentials for a user to join a voice chat
   */
  async generateCallCredentials(userId?: string): Promise<StreamCallCredentials> {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const callId = crypto.randomUUID().replace(/-/g, '').substring(0, 12);
    const generatedUserId = userId || `user-${crypto.randomUUID().replace(/-/g, '').substring(0, 8)}`;
    const callType = 'audio_room'; // Use audio_room for voice-only chat

    const token = this.client.generateUserToken({
      user_id: generatedUserId,
    });

    return {
      apiKey: this.apiKey,
      token,
      callType,
      callId,
      userId: generatedUserId,
    };
  }

  /**
   * Connect AI agent powered by GitHub Models to a voice call
   */
  async connectAIAgent(callType: string, callId: string, agentUserId = 'vox-assistant') {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const call = this.client.video.call(callType, callId);

    try {
      // Create a voice call session to track conversation
      const session = new VoiceCallSession(callId, agentUserId, this.githubClient);
      this.activeCalls.set(callId, session);

      console.log(`✅ AI agent '${agentUserId}' connected to call ${callId}`);
      console.log('🤖 Using GitHub Models API for voice responses');

      return {
        call,
        session,
      };
    } catch (error) {
      console.error('❌ Failed to connect AI agent:', error);
      throw error;
    }
  }

  /**
   * Process voice transcription and generate AI response using GitHub Models
   */
  async processVoiceMessage(
    callId: string,
    userMessage: string,
    userId: string
  ): Promise<string> {
    const session = this.activeCalls.get(callId);
    
    if (!session) {
      throw new Error(`No active session found for call ${callId}`);
    }

    // Add user message to conversation history
    session.addMessage('user', userMessage);

    // Generate AI response using GitHub Models
    const conversationHistory = session.getConversationHistory();
    const response = await this.githubClient.chat(
      userMessage,
      conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      true // Voice mode
    );

    // Add AI response to history
    session.addMessage('assistant', response);

    console.log(`🗣️ User (${userId}): ${userMessage}`);
    console.log(`🤖 AI Response: ${response}`);

    return response;
  }

  /**
   * Stream AI response in real-time using GitHub Models
   */
  async *streamVoiceResponse(
    callId: string,
    userMessage: string,
    userId: string
  ): AsyncGenerator<string, void, unknown> {
    const session = this.activeCalls.get(callId);
    
    if (!session) {
      throw new Error(`No active session found for call ${callId}`);
    }

    // Add user message to conversation history
    session.addMessage('user', userMessage);

    // Generate streaming AI response using GitHub Models
    const conversationHistory = session.getConversationHistory();
    
    let fullResponse = '';
    
    for await (const chunk of this.githubClient.chatStream(
      userMessage,
      conversationHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })),
      true // Voice mode
    )) {
      fullResponse += chunk;
      yield chunk;
    }

    // Add complete AI response to history
    session.addMessage('assistant', fullResponse);

    console.log(`🗣️ User (${userId}): ${userMessage}`);
    console.log(`🤖 AI Response: ${fullResponse}`);
  }

  /**
   * Get call statistics and conversation history
   */
  getCallSession(callId: string): VoiceCallSession | undefined {
    return this.activeCalls.get(callId);
  }

  /**
   * End a voice call and clean up session
   */
  async endCall(callType: string, callId: string) {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const call = this.client.video.call(callType, callId);
    
    try {
      await call.endCall();
      
      // Clean up session
      const session = this.activeCalls.get(callId);
      if (session) {
        console.log(`📊 Call ${callId} stats:`, session.getStats());
        this.activeCalls.delete(callId);
      }

      console.log(`✅ Call ${callId} ended successfully`);
      return { success: true };
    } catch (error) {
      console.error('Failed to end call:', error);
      throw error;
    }
  }

  /**
   * List active calls
   */
  async listActiveCalls() {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const response = await this.client.video.queryCalls({
      filter_conditions: { ongoing: true },
      limit: 25,
    });

    return response.calls;
  }

  /**
   * Get all active voice call sessions
   */
  getActiveSessions(): Map<string, VoiceCallSession> {
    return this.activeCalls;
  }
}

/**
 * Voice Call Session - Tracks conversation history and stats for a single call
 */
class VoiceCallSession {
  private callId: string;
  private agentUserId: string;
  private githubClient: GitHubModelsClient;
  private conversationHistory: VoiceMessage[] = [];
  private startTime: number;
  private messageCount: number = 0;

  constructor(callId: string, agentUserId: string, githubClient: GitHubModelsClient) {
    this.callId = callId;
    this.agentUserId = agentUserId;
    this.githubClient = githubClient;
    this.startTime = Date.now();
    
    console.log(`📞 New voice session started: ${callId}`);
  }

  addMessage(role: 'user' | 'assistant', content: string) {
    this.conversationHistory.push({
      role,
      content,
      timestamp: Date.now(),
    });
    this.messageCount++;
  }

  getConversationHistory(): VoiceMessage[] {
    return this.conversationHistory;
  }

  getStats() {
    const duration = Date.now() - this.startTime;
    return {
      callId: this.callId,
      duration: Math.round(duration / 1000), // seconds
      messageCount: this.messageCount,
      userMessages: this.conversationHistory.filter(m => m.role === 'user').length,
      aiMessages: this.conversationHistory.filter(m => m.role === 'assistant').length,
      startTime: new Date(this.startTime).toISOString(),
    };
  }

  getCallId(): string {
    return this.callId;
  }
}

// Export singleton instance
export const streamVideoGitHubService = new StreamVideoGitHubService();

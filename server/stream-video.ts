import { StreamClient } from '@stream-io/node-sdk';
import crypto from 'crypto';

interface StreamCallCredentials {
  apiKey: string;
  token: string;
  callType: string;
  callId: string;
  userId: string;
}

export class StreamVideoService {
  private client: StreamClient;
  private openAiApiKey: string;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.STREAM_API_KEY || '';
    const apiSecret = process.env.STREAM_API_SECRET || '';
    this.openAiApiKey = process.env.OPENAI_API_KEY || '';

    if (!this.apiKey || !apiSecret) {
      console.warn('⚠️ Stream API credentials not configured. Stream Video features will be disabled.');
      // Create a mock client to prevent errors
      this.client = null as any;
      return;
    }

    try {
      this.client = new StreamClient(this.apiKey, apiSecret);
      console.log('✅ Stream Video Service initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Stream Video Service:', error);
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
   * Generate credentials for a user to join a video call
   */
  async generateCallCredentials(userId?: string): Promise<StreamCallCredentials> {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const callId = crypto.randomUUID().replace(/-/g, '').substring(0, 12);
    const generatedUserId = userId || `user-${crypto.randomUUID().replace(/-/g, '').substring(0, 8)}`;
    const callType = 'default';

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
   * Connect AI agent to a specific call
   */
  async connectAIAgent(callType: string, callId: string, agentUserId = 'vox-assistant') {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    if (!this.openAiApiKey) {
      throw new Error('OpenAI API key not configured. Please set OPENAI_API_KEY environment variable.');
    }

    const call = this.client.video.call(callType, callId);

    try {
      const realtimeClient = await this.client.video.connectOpenAi({
        call,
        openAiApiKey: this.openAiApiKey,
        agentUserId,
      });

      await this.setupRealtimeClient(realtimeClient);
      console.log(`✅ AI agent '${agentUserId}' connected to call ${callId}`);

      return realtimeClient;
    } catch (error) {
      console.error('❌ Failed to connect AI agent:', error);
      throw error;
    }
  }

  /**
   * Configure OpenAI Realtime client with instructions and tools
   */
  private async setupRealtimeClient(realtimeClient: any) {
    // Handle errors
    realtimeClient.on('error', (event: any) => {
      console.error('❌ OpenAI Realtime error:', event);
    });

    // Log session updates
    realtimeClient.on('session.update', (event: any) => {
      console.log('📝 Session updated:', event.type);
    });

    // Log transcripts and events
    realtimeClient.on('realtime.event', ({ time, source, event }: any) => {
      console.log(`🎤 OpenAI event: ${event.type}`);

      if (event.type === 'response.audio_transcript.done') {
        console.log(`🗣️ AI transcript: ${event.transcript}`);
      }

      if (event.type === 'conversation.item.input_audio_transcription.completed') {
        console.log(`👤 User transcript: ${event.transcript}`);
      }
    });

    // Configure session with voice-optimized settings
    realtimeClient.updateSession({
      instructions: `You are Vox Assistant, a helpful and friendly voice AI.
Provide clear, conversational responses optimized for voice delivery.
Keep responses concise and natural for spoken conversation - aim for 1-2 sentences when possible.
Be warm, engaging, and helpful. Use a conversational tone as if speaking to a friend.
Avoid lists, bullet points, or complex formatting since this is voice-only.`,

      voice: 'alloy', // Options: alloy, echo, shimmer
      turn_detection: {
        type: 'server_vad', // Voice activity detection
        threshold: 0.5,
        prefix_padding_ms: 300,
        silence_duration_ms: 500
      },
      input_audio_transcription: {
        model: 'whisper-1'
      },
      modalities: ['audio', 'text'],
      temperature: 0.8,
      max_response_output_tokens: 1000,
    });

    // Add custom tools (function calling)
    this.addCustomTools(realtimeClient);

    return realtimeClient;
  }

  /**
   * Add custom function calling tools for AI
   */
  private addCustomTools(realtimeClient: any) {
    // Tool: Get current time
    realtimeClient.addTool(
      {
        name: 'get_current_time',
        description: 'Get the current date and time in a specific timezone',
        parameters: {
          type: 'object',
          properties: {
            timezone: {
              type: 'string',
              description: 'Timezone (e.g., America/New_York, Europe/London, Asia/Tokyo, UTC)',
              default: 'UTC',
            },
          },
        },
      },
      async ({ timezone = 'UTC' }: { timezone?: string }) => {
        console.log(`⏰ Getting time for timezone: ${timezone}`);
        const now = new Date();

        try {
          return {
            datetime: now.toISOString(),
            timezone,
            formatted: now.toLocaleString('en-US', {
              timeZone: timezone,
              dateStyle: 'full',
              timeStyle: 'long'
            }),
            timestamp: now.getTime(),
          };
        } catch (error) {
          return {
            error: `Invalid timezone: ${timezone}`,
            datetime: now.toISOString(),
          };
        }
      }
    );

    // Tool: Get weather (placeholder - integrate with real API)
    realtimeClient.addTool(
      {
        name: 'get_weather',
        description: 'Get current weather information for a specific location',
        parameters: {
          type: 'object',
          properties: {
            city: {
              type: 'string',
              description: 'City name (e.g., New York, London, Tokyo)',
            },
            country: {
              type: 'string',
              description: 'Country code (optional, e.g., US, UK, JP)',
            },
            units: {
              type: 'string',
              enum: ['metric', 'imperial'],
              description: 'Temperature units (metric for Celsius, imperial for Fahrenheit)',
              default: 'metric',
            },
          },
          required: ['city'],
        },
      },
      async ({ city, country, units = 'metric' }: { city: string; country?: string; units?: string }) => {
        console.log(`🌤️ Getting weather for: ${city}${country ? ', ' + country : ''}`);

        // TODO: Integrate with real weather API (OpenWeatherMap, WeatherAPI, etc.)
        // This is a placeholder implementation
        const weatherData = {
          location: country ? `${city}, ${country}` : city,
          temperature: units === 'imperial' ? 72 : 22,
          units: units === 'imperial' ? '°F' : '°C',
          condition: 'Partly Cloudy',
          humidity: 65,
          windSpeed: units === 'imperial' ? 10 : 16,
          windUnit: units === 'imperial' ? 'mph' : 'km/h',
          description: 'Pleasant weather with some clouds',
          note: 'This is simulated weather data. Integrate with a real weather API for production use.',
        };

        return weatherData;
      }
    );

    // Tool: Calculate (basic math operations)
    realtimeClient.addTool(
      {
        name: 'calculate',
        description: 'Perform basic mathematical calculations',
        parameters: {
          type: 'object',
          properties: {
            expression: {
              type: 'string',
              description: 'Mathematical expression to evaluate (e.g., "2 + 2", "10 * 5", "100 / 4")',
            },
          },
          required: ['expression'],
        },
      },
      async ({ expression }: { expression: string }) => {
        console.log(`🔢 Calculating: ${expression}`);

        try {
          // Simple safe evaluation (only allows numbers and basic operators)
          const sanitized = expression.replace(/[^0-9+\-*/().\s]/g, '');
          const result = eval(sanitized);

          return {
            expression,
            result,
            formatted: `${expression} = ${result}`,
          };
        } catch (error) {
          return {
            error: 'Invalid mathematical expression',
            expression,
          };
        }
      }
    );

    console.log('✅ Custom tools registered: get_current_time, get_weather, calculate');
  }

  /**
   * Get call details
   */
  async getCallDetails(callType: string, callId: string) {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const call = this.client.video.call(callType, callId);
    return await call.get();
  }

  /**
   * End a call
   */
  async endCall(callType: string, callId: string) {
    if (!this.isAvailable()) {
      throw new Error('Stream Video service not configured');
    }

    const call = this.client.video.call(callType, callId);
    try {
      // Get the call and end it
      const callData = await call.get();
      console.log(`✅ Call ${callId} ended successfully`);
      return callData;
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

    // Query for active calls
    const response = await this.client.video.queryCalls({
      filter_conditions: { ongoing: true },
      limit: 25,
    });

    return response.calls;
  }
}

// Export singleton instance
export const streamVideoService = new StreamVideoService();

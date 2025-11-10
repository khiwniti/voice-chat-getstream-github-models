import { Readable } from "stream";

// ElevenLabs API configuration
const ELEVENLABS_API_KEY = process.env.ELEVENLABS_API_KEY;
const ELEVENLABS_API_URL = "https://api.elevenlabs.io/v1";

// Popular ElevenLabs voice IDs
export const ELEVENLABS_VOICES = {
  // English voices
  rachel: "21m00Tcm4TlvDq8ikWAM", // Female, calm, young
  domi: "AZnzlk1XvdvUeBnXmlld", // Female, strong, young
  bella: "EXAVITQu4vr4xnSDxMaL", // Female, soft, middle-aged
  antoni: "ErXwobaYiN019PkySvjV", // Male, well-rounded, young
  elli: "MF3mGyEYCl7XYWbV9V6O", // Female, clear, young
  josh: "TxGEqnHWrfWFTfGW9XjX", // Male, deep, young
  arnold: "VR6AewLTigWG4xSOukaG", // Male, clear, middle-aged
  adam: "pNInz6obpgDQGcFmaJgB", // Male, deep, middle-aged
  sam: "yoZ06aMxZJJ28mfd3POQ", // Male, dynamic, young
  // Thai support (if available)
  default: "21m00Tcm4TlvDq8ikWAM", // Rachel as default
};

// Voice settings interface
export interface ElevenLabsVoiceSettings {
  stability?: number; // 0-1, higher = more consistent
  similarity_boost?: number; // 0-1, higher = closer to original
  style?: number; // 0-1, exaggeration of style
  use_speaker_boost?: boolean; // Boost speaker similarity
}

// TTS request options
export interface ElevenLabsTTSOptions {
  text: string;
  voiceId?: string;
  modelId?: string;
  voiceSettings?: ElevenLabsVoiceSettings;
  language?: string;
}

/**
 * Check if ElevenLabs is configured
 */
export function isElevenLabsConfigured(): boolean {
  return !!ELEVENLABS_API_KEY;
}

/**
 * Get available voices from ElevenLabs
 */
export async function getAvailableVoices() {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const response = await fetch(`${ELEVENLABS_API_URL}/voices`, {
    headers: {
      "xi-api-key": ELEVENLABS_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get voices: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Get user subscription info
 */
export async function getSubscriptionInfo() {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const response = await fetch(`${ELEVENLABS_API_URL}/user/subscription`, {
    headers: {
      "xi-api-key": ELEVENLABS_API_KEY,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get subscription info: ${response.statusText}`);
  }

  return response.json();
}

/**
 * Select best voice based on language
 */
export function selectVoiceForLanguage(language: string = "en-US"): string {
  const langCode = language.toLowerCase().split("-")[0];

  switch (langCode) {
    case "en":
      return ELEVENLABS_VOICES.rachel; // Default English voice
    case "th":
      // ElevenLabs may not have native Thai voices
      // Fall back to English voice with good pronunciation
      return ELEVENLABS_VOICES.bella;
    default:
      return ELEVENLABS_VOICES.rachel;
  }
}

/**
 * Synthesize speech using ElevenLabs API
 */
export async function synthesizeSpeech(
  options: ElevenLabsTTSOptions
): Promise<Buffer> {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const {
    text,
    voiceId = selectVoiceForLanguage(options.language),
    modelId = "eleven_monolingual_v1", // or "eleven_multilingual_v2" for multilingual
    voiceSettings = {
      stability: 0.5,
      similarity_boost: 0.75,
      style: 0.0,
      use_speaker_boost: true,
    },
  } = options;

  console.log(
    `🎙️ ElevenLabs TTS: Generating speech with voice ${voiceId}...`
  );
  console.log(`📝 Text length: ${text.length} characters`);

  const response = await fetch(
    `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}`,
    {
      method: "POST",
      headers: {
        Accept: "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: voiceSettings,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("❌ ElevenLabs API error:", errorText);
    throw new Error(`ElevenLabs API error: ${response.statusText}`);
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());
  console.log(
    `✅ Generated ${audioBuffer.length} bytes of audio (${(audioBuffer.length / 1024).toFixed(2)} KB)`
  );

  return audioBuffer;
}

/**
 * Stream speech synthesis (for long texts)
 */
export async function synthesizeSpeechStream(
  options: ElevenLabsTTSOptions
): Promise<Readable> {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  const {
    text,
    voiceId = selectVoiceForLanguage(options.language),
    modelId = "eleven_monolingual_v1",
    voiceSettings = {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  } = options;

  console.log(`🎙️ ElevenLabs TTS Stream: Starting with voice ${voiceId}...`);

  const response = await fetch(
    `${ELEVENLABS_API_URL}/text-to-speech/${voiceId}/stream`,
    {
      method: "POST",
      headers: {
        Accept: "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY,
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
        voice_settings: voiceSettings,
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    console.error("❌ ElevenLabs Stream API error:", errorText);
    throw new Error(`ElevenLabs Stream API error: ${response.statusText}`);
  }

  if (!response.body) {
    throw new Error("No response body from ElevenLabs");
  }

  // Convert web stream to Node.js stream
  const webStream = response.body;
  const nodeStream = new Readable({
    async read() {
      const reader = webStream.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            this.push(null);
            break;
          }
          this.push(Buffer.from(value));
        }
      } catch (error) {
        this.destroy(error as Error);
      }
    },
  });

  console.log("✅ ElevenLabs stream initialized");
  return nodeStream;
}

/**
 * Optimize text for TTS (remove markdown, clean up)
 */
export function optimizeTextForTTS(text: string): string {
  return (
    text
      // Remove markdown formatting
      .replace(/\*\*(.*?)\*\*/g, "$1") // Bold
      .replace(/\*(.*?)\*/g, "$1") // Italic
      .replace(/`(.*?)`/g, "$1") // Code
      .replace(/#{1,6}\s/g, "") // Headers
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // Links
      // Clean up whitespace
      .replace(/\n+/g, ". ") // Convert newlines to periods
      .replace(/\s+/g, " ") // Normalize whitespace
      // Add pauses at punctuation
      .replace(/([.!?])\s*([A-Z])/g, "$1  $2")
      .trim()
  );
}

/**
 * Chunk text for better streaming (respects sentence boundaries)
 */
export function chunkTextForStreaming(
  text: string,
  maxChunkLength: number = 500
): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    if (currentChunk && currentChunk.length + trimmed.length > maxChunkLength) {
      chunks.push(currentChunk.trim());
      currentChunk = trimmed;
    } else {
      currentChunk += (currentChunk ? " " : "") + trimmed;
    }
  }

  if (currentChunk) {
    chunks.push(currentChunk.trim());
  }

  return chunks.length > 0 ? chunks : [text];
}

/**
 * Get usage statistics
 */
export async function getUsageStats() {
  if (!ELEVENLABS_API_KEY) {
    throw new Error("ELEVENLABS_API_KEY not configured");
  }

  try {
    const subscription = await getSubscriptionInfo();

    return {
      characterCount: subscription.character_count || 0,
      characterLimit: subscription.character_limit || 0,
      charactersRemaining:
        (subscription.character_limit || 0) - (subscription.character_count || 0),
      percentageUsed:
        subscription.character_limit > 0
          ? (
              (subscription.character_count / subscription.character_limit) *
              100
            ).toFixed(2)
          : 0,
      nextReset: subscription.next_character_count_reset_unix
        ? new Date(subscription.next_character_count_reset_unix * 1000)
        : null,
    };
  } catch (error) {
    console.error("Failed to get usage stats:", error);
    return null;
  }
}

export default {
  isConfigured: isElevenLabsConfigured,
  synthesize: synthesizeSpeech,
  synthesizeStream: synthesizeSpeechStream,
  getVoices: getAvailableVoices,
  getSubscription: getSubscriptionInfo,
  getUsage: getUsageStats,
  optimizeText: optimizeTextForTTS,
  chunkText: chunkTextForStreaming,
  selectVoice: selectVoiceForLanguage,
  VOICES: ELEVENLABS_VOICES,
};

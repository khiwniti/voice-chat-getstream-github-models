import { useState, useCallback, useRef, useEffect } from "react";
import { useLanguage } from "./useLanguage";

// ElevenLabs voice IDs
export const ELEVENLABS_VOICES = {
  rachel: "21m00Tcm4TlvDq8ikWAM", // Female, calm
  bella: "EXAVITQu4vr4xnSDxMaL", // Female, soft
  antoni: "ErXwobaYiN019PkySvjV", // Male, well-rounded
  josh: "TxGEqnHWrfWFTfGW9XjX", // Male, deep
  elli: "MF3mGyEYCl7XYWbV9V6O", // Female, clear
  default: "21m00Tcm4TlvDq8ikWAM", // Rachel
};

interface UseElevenLabsTTSOptions {
  fallbackToBrowser?: boolean;
  autoPlay?: boolean;
  cacheAudio?: boolean;
}

interface SpeakOptions {
  text: string;
  voiceId?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: any) => void;
}

export function useElevenLabsTTS(options: UseElevenLabsTTSOptions = {}) {
  const {
    fallbackToBrowser = true,
    autoPlay = true,
    cacheAudio = true,
  } = options;

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usage, setUsage] = useState<any>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioCache = useRef<Map<string, string>>(new Map());
  const { currentLanguage } = useLanguage();

  // Check if ElevenLabs is configured
  useEffect(() => {
    checkConfiguration();
  }, []);

  const checkConfiguration = async () => {
    try {
      const response = await fetch("/api/tts/elevenlabs/status");
      const data = await response.json();
      setIsConfigured(data.configured);

      if (data.configured) {
        console.log("✅ ElevenLabs TTS is configured");
        fetchUsage();
      } else {
        console.log("⚠️ ElevenLabs TTS not configured - will use browser TTS");
      }
    } catch (error) {
      console.error("Failed to check ElevenLabs status:", error);
      setIsConfigured(false);
    }
  };

  // Fetch usage statistics
  const fetchUsage = async () => {
    try {
      const response = await fetch("/api/tts/elevenlabs/usage");
      if (response.ok) {
        const data = await response.json();
        setUsage(data);
        console.log(
          `📊 ElevenLabs Usage: ${data.characterCount}/${data.characterLimit} (${data.percentageUsed}%)`
        );
      }
    } catch (error) {
      console.error("Failed to fetch usage:", error);
    }
  };

  // Get cached audio or fetch new
  const getAudio = async (text: string, voiceId?: string): Promise<string> => {
    const cacheKey = `${text}-${voiceId || "default"}`;

    // Check cache
    if (cacheAudio && audioCache.current.has(cacheKey)) {
      console.log("✅ Using cached audio");
      return audioCache.current.get(cacheKey)!;
    }

    // Fetch new audio
    console.log(`🎙️ Fetching audio from ElevenLabs...`);
    const response = await fetch("/api/tts/elevenlabs/synthesize", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        voiceId: voiceId || selectVoiceForLanguage(currentLanguage),
        language: currentLanguage,
      }),
    });

    if (!response.ok) {
      throw new Error(`ElevenLabs API error: ${response.statusText}`);
    }

    // Convert to blob and create URL
    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    // Cache the URL
    if (cacheAudio) {
      audioCache.current.set(cacheKey, audioUrl);
    }

    return audioUrl;
  };

  // Select best voice for language
  const selectVoiceForLanguage = (language: string): string => {
    const langCode = language.toLowerCase().split("-")[0];

    switch (langCode) {
      case "en":
        return ELEVENLABS_VOICES.rachel;
      case "th":
        return ELEVENLABS_VOICES.bella; // Best for clarity
      default:
        return ELEVENLABS_VOICES.default;
    }
  };

  // Main speak function
  const speak = useCallback(
    async (options: SpeakOptions) => {
      const { text, voiceId, onStart, onEnd, onError } = options;

      if (!text) {
        console.warn("⚠️ No text provided to speak");
        return;
      }

      try {
        setIsLoading(true);
        setError(null);

        // Try ElevenLabs if configured
        if (isConfigured) {
          try {
            console.log(`🎙️ Using ElevenLabs TTS for: "${text.substring(0, 50)}..."`);

            const audioUrl = await getAudio(text, voiceId);

            // Create audio element
            const audio = new Audio(audioUrl);
            audioRef.current = audio;

            audio.onloadeddata = () => {
              setIsLoading(false);
              setIsSpeaking(true);
              onStart?.();
              console.log("🔊 ElevenLabs audio ready");
            };

            audio.onplay = () => {
              console.log("▶️ Playing ElevenLabs audio");
            };

            audio.onended = () => {
              setIsSpeaking(false);
              onEnd?.();
              console.log("✅ ElevenLabs audio finished");

              // Refresh usage after playing
              fetchUsage();
            };

            audio.onerror = (event) => {
              console.error("❌ Audio playback error:", event);
              setIsSpeaking(false);
              setIsLoading(false);

              // Fallback to browser TTS
              if (fallbackToBrowser) {
                console.log("⚠️ Falling back to browser TTS");
                fallbackToSpeechSynthesis(text, onStart, onEnd, onError);
              } else {
                const error = new Error("Audio playback failed");
                setError(error.message);
                onError?.(error);
              }
            };

            // Play audio
            if (autoPlay) {
              await audio.play();
            }

            return;
          } catch (elevenLabsError: any) {
            console.error("❌ ElevenLabs TTS error:", elevenLabsError);
            setError(elevenLabsError.message);

            // Fallback to browser TTS
            if (fallbackToBrowser) {
              console.log("⚠️ ElevenLabs failed, falling back to browser TTS");
              fallbackToSpeechSynthesis(text, onStart, onEnd, onError);
            } else {
              throw elevenLabsError;
            }
          }
        } else if (fallbackToBrowser) {
          // Use browser TTS directly if ElevenLabs not configured
          console.log("🔊 Using browser TTS (ElevenLabs not configured)");
          fallbackToSpeechSynthesis(text, onStart, onEnd, onError);
        } else {
          throw new Error("ElevenLabs not configured and fallback disabled");
        }
      } catch (error: any) {
        console.error("❌ TTS error:", error);
        setIsLoading(false);
        setIsSpeaking(false);
        setError(error.message);
        onError?.(error);
      }
    },
    [isConfigured, currentLanguage, fallbackToBrowser, autoPlay, cacheAudio]
  );

  // Fallback to browser Speech Synthesis
  const fallbackToSpeechSynthesis = (
    text: string,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (error: any) => void
  ) => {
    try {
      if (!("speechSynthesis" in window)) {
        throw new Error("Speech synthesis not supported");
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLanguage;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsLoading(false);
        onStart?.();
      };

      utterance.onend = () => {
        setIsSpeaking(false);
        onEnd?.();
      };

      utterance.onerror = (event) => {
        console.error("Speech synthesis error:", event);
        setIsSpeaking(false);
        setIsLoading(false);
        onError?.(event);
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("Fallback TTS error:", error);
      setIsLoading(false);
      setIsSpeaking(false);
      onError?.(error);
    }
  };

  // Stop speaking
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setIsSpeaking(false);
    setIsLoading(false);
    console.log("⏹️ TTS stopped");
  }, []);

  // Clear cache
  const clearCache = useCallback(() => {
    audioCache.current.forEach((url) => {
      URL.revokeObjectURL(url);
    });
    audioCache.current.clear();
    console.log("🗑️ Audio cache cleared");
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop();
      clearCache();
    };
  }, []);

  return {
    speak,
    stop,
    clearCache,
    isSpeaking,
    isLoading,
    isConfigured,
    error,
    usage,
    refreshUsage: fetchUsage,
    VOICES: ELEVENLABS_VOICES,
  };
}

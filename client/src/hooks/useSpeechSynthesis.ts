import { useState, useEffect, useRef, useCallback } from "react";
import { useLanguage } from "./useLanguage";

// Voice settings interface
export interface VoiceSettings {
  rate: number;
  pitch: number;
  volume: number;
  voice: string | null; // voice URI
}

// Default settings
const DEFAULT_SETTINGS: VoiceSettings = {
  rate: 1.0,
  pitch: 1.0,
  volume: 1.0,
  voice: null,
};

// Storage key
const VOICE_SETTINGS_KEY = "vox-voice-settings";

// Smart text chunking - splits at sentence boundaries
function chunkText(text: string, maxChunkLength: number = 200): string[] {
  // Split by sentence boundaries
  const sentences = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (!trimmed) continue;

    // If adding this sentence would exceed max length, push current chunk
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

export function useSpeechSynthesis() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isSupported, setIsSupported] = useState(false);
  const [isVoiceReady, setIsVoiceReady] = useState(false);
  const [currentChunk, setCurrentChunk] = useState(0);
  const [totalChunks, setTotalChunks] = useState(0);
  const [settings, setSettings] = useState<VoiceSettings>(DEFAULT_SETTINGS);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const chunkQueueRef = useRef<string[]>([]);
  const callbacksRef = useRef<{
    onStart?: () => void;
    onEnd?: () => void;
    onError?: (event: any) => void;
    onProgress?: (chunk: number, total: number) => void;
  }>({});

  const { currentLanguage, findVoiceForLanguage } = useLanguage();

  // Load settings from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOICE_SETTINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        console.log("✅ Loaded voice settings:", parsed);
      }
    } catch (error) {
      console.error("❌ Failed to load voice settings:", error);
    }
  }, []);

  // Save settings to localStorage
  const updateSettings = useCallback((newSettings: Partial<VoiceSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(VOICE_SETTINGS_KEY, JSON.stringify(updated));
        console.log("✅ Saved voice settings:", updated);
      } catch (error) {
        console.error("❌ Failed to save voice settings:", error);
      }
      return updated;
    });
  }, []);

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setIsSupported(true);

      const loadVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        if (availableVoices.length > 0) {
          setVoices(availableVoices);
          setIsVoiceReady(true);
          console.log(
            `✅ Loaded ${availableVoices.length} voices for speech synthesis`,
          );
        }
      };

      // Try immediate load
      loadVoices();

      // Chrome requires waiting for voiceschanged event
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
      }

      // Fallback retry
      const voiceLoadTimeout = setTimeout(() => {
        const currentVoices = window.speechSynthesis.getVoices();
        if (currentVoices.length === 0) {
          console.warn(
            "⚠️ Voices failed to load after 1 second - TTS may not work",
          );
        } else if (currentVoices.length > 0) {
          setVoices(currentVoices);
          setIsVoiceReady(true);
          console.log(
            `✅ Retry successful: Loaded ${currentVoices.length} voices`,
          );
        }
      }, 1000);

      return () => {
        clearTimeout(voiceLoadTimeout);
        window.speechSynthesis.cancel();
      };
    }
  }, []);

  // Process next chunk in queue
  const processNextChunk = useCallback(() => {
    if (chunkQueueRef.current.length === 0) {
      console.log("✅ All chunks processed");
      setIsSpeaking(false);
      setCurrentChunk(0);
      setTotalChunks(0);
      callbacksRef.current.onEnd?.();
      return;
    }

    const nextChunk = chunkQueueRef.current.shift()!;
    const chunkIndex = totalChunks - chunkQueueRef.current.length;
    setCurrentChunk(chunkIndex);

    console.log(
      `🔊 Speaking chunk ${chunkIndex}/${totalChunks}: "${nextChunk.substring(0, 50)}..."`,
    );
    callbacksRef.current.onProgress?.(chunkIndex, totalChunks);

    try {
      window.speechSynthesis.cancel(); // Clear any pending utterances

      const utterance = new SpeechSynthesisUtterance(nextChunk);

      // Select voice
      let selectedVoice: SpeechSynthesisVoice | null = null;

      // Try user's preferred voice first
      if (settings.voice && voices.length > 0) {
        selectedVoice =
          voices.find((v) => v.voiceURI === settings.voice) || null;
      }

      // Fallback to language-matched voice
      if (!selectedVoice && voices.length > 0) {
        selectedVoice = findVoiceForLanguage(voices, currentLanguage);
      }

      if (selectedVoice) {
        utterance.voice = selectedVoice;
        console.log(
          `✅ Using voice: ${selectedVoice.name} (${selectedVoice.lang})`,
        );
      }

      // Apply settings
      utterance.rate = settings.rate;
      utterance.pitch = settings.pitch;
      utterance.volume = settings.volume;

      utterance.onstart = () => {
        if (chunkIndex === 1) {
          console.log("🔊 Speech synthesis started");
          callbacksRef.current.onStart?.();
        }
      };

      utterance.onend = () => {
        console.log(`✅ Chunk ${chunkIndex}/${totalChunks} completed`);
        // Process next chunk after a brief pause
        setTimeout(() => processNextChunk(), 100);
      };

      utterance.onerror = (event) => {
        if (event.error !== "interrupted") {
          console.error("❌ Speech synthesis error:", event);
          callbacksRef.current.onError?.(event);
        }

        // Try to recover by moving to next chunk
        if (chunkQueueRef.current.length > 0) {
          console.log("⚠️ Attempting to recover by skipping to next chunk");
          setTimeout(() => processNextChunk(), 100);
        } else {
          setIsSpeaking(false);
          setCurrentChunk(0);
          setTotalChunks(0);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    } catch (error) {
      console.error("❌ Failed to speak chunk:", error);
      callbacksRef.current.onError?.(error);

      // Try next chunk on error
      if (chunkQueueRef.current.length > 0) {
        setTimeout(() => processNextChunk(), 100);
      } else {
        setIsSpeaking(false);
        setCurrentChunk(0);
        setTotalChunks(0);
      }
    }
  }, [voices, settings, currentLanguage, findVoiceForLanguage, totalChunks]);

  // Main speak function with chunking
  const speak = useCallback(
    (
      text: string,
      options?: {
        rate?: number;
        pitch?: number;
        volume?: number;
        onStart?: () => void;
        onEnd?: () => void;
        onError?: (event: any) => void;
        onProgress?: (chunk: number, total: number) => void;
        enableChunking?: boolean;
        maxChunkLength?: number;
      },
    ) => {
      if (!isSupported || !text) {
        console.warn("⚠️ Speech synthesis not supported or empty text");
        return;
      }

      try {
        // Stop any current speech
        window.speechSynthesis.cancel();
        chunkQueueRef.current = [];

        // Store callbacks
        callbacksRef.current = {
          onStart: options?.onStart,
          onEnd: options?.onEnd,
          onError: options?.onError,
          onProgress: options?.onProgress,
        };

        // Apply temporary settings if provided
        const effectiveSettings = {
          ...settings,
          ...(options?.rate !== undefined && { rate: options.rate }),
          ...(options?.pitch !== undefined && { pitch: options.pitch }),
          ...(options?.volume !== undefined && { volume: options.volume }),
        };

        // Update settings if they differ
        if (
          options?.rate !== undefined ||
          options?.pitch !== undefined ||
          options?.volume !== undefined
        ) {
          setSettings(effectiveSettings);
        }

        // Chunk the text for better delivery (enabled by default for texts > 200 chars)
        const shouldChunk =
          options?.enableChunking !== false && text.length > 200;
        const chunks = shouldChunk
          ? chunkText(text, options?.maxChunkLength || 200)
          : [text];

        console.log(`📝 Text length: ${text.length}, Chunks: ${chunks.length}`);

        chunkQueueRef.current = chunks;
        setTotalChunks(chunks.length);
        setCurrentChunk(0);
        setIsSpeaking(true);

        // Start processing chunks
        processNextChunk();
      } catch (error) {
        console.error("❌ Failed to initiate speech synthesis:", error);
        setIsSpeaking(false);
        callbacksRef.current.onError?.(error);
      }
    },
    [isSupported, settings, processNextChunk],
  );

  const stop = useCallback(() => {
    if (isSupported) {
      window.speechSynthesis.cancel();
      chunkQueueRef.current = [];
      setIsSpeaking(false);
      setCurrentChunk(0);
      setTotalChunks(0);
      console.log("⏹️ Speech stopped");
    }
  }, [isSupported]);

  const pause = useCallback(() => {
    if (isSupported && isSpeaking) {
      window.speechSynthesis.pause();
      console.log("⏸️ Speech paused");
    }
  }, [isSupported, isSpeaking]);

  const resume = useCallback(() => {
    if (isSupported && isSpeaking) {
      window.speechSynthesis.resume();
      console.log("▶️ Speech resumed");
    }
  }, [isSupported, isSpeaking]);

  // Get progress percentage
  const progress = totalChunks > 0 ? (currentChunk / totalChunks) * 100 : 0;

  return {
    speak,
    stop,
    pause,
    resume,
    updateSettings,
    isSpeaking,
    isSupported,
    isVoiceReady,
    voices,
    settings,
    progress,
    currentChunk,
    totalChunks,
  };
}

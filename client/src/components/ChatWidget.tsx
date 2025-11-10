import { useState, useRef, useEffect } from "react";
import {
  MessageCircle,
  X,
  Mic,
  Send,
  Type,
  Volume2,
  VolumeX,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { ChatMessage } from "./ChatMessage";
import { VoiceVisualization } from "./VoiceVisualization";
import { VoiceSettings } from "./VoiceSettings";
import { type Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { useElevenLabsTTS } from "@/hooks/useElevenLabsTTS";
import { useStreamingChat } from "@/hooks/useStreamingChat";
import { useLanguage } from "@/hooks/useLanguage";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastSpokenMessageId, setLastSpokenMessageId] = useState<string | null>(
    null,
  );
  const [sentenceQueue, setSentenceQueue] = useState<string[]>([]);
  const [isProcessingQueue, setIsProcessingQueue] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const voiceModeRef = useRef(isVoiceMode);
  const { toast } = useToast();
  const {
    getSpeechRecognitionLocale,
    changeLanguage,
    currentLanguage,
    getLanguageDisplayName,
    getLanguageFlag,
  } = useLanguage();
  const [detectedLanguage, setDetectedLanguage] = useState<string>("en");
  const [autoDetectLanguage, setAutoDetectLanguage] = useState<boolean>(true);
  const autoDetectRef = useRef(autoDetectLanguage);
  // Use ElevenLabs TTS with automatic fallback to browser TTS
  const {
    speak,
    stop,
    isSpeaking,
    isLoading: isTTSLoading,
    isConfigured: isElevenLabsConfigured,
    error: ttsError,
  } = useElevenLabsTTS({
    fallbackToBrowser: true, // Auto-fallback if ElevenLabs fails
    autoPlay: true,
    cacheAudio: true,
  });

  // Keep browser TTS available for settings UI
  const {
    isSupported: isTTSSupported,
    isVoiceReady,
    updateSettings,
    settings: voiceSettings,
    voices,
    progress: voiceProgress,
    currentChunk,
    totalChunks,
  } = useSpeechSynthesis();

  // Keep autoDetectRef in sync with autoDetectLanguage state
  useEffect(() => {
    autoDetectRef.current = autoDetectLanguage;
  }, [autoDetectLanguage]);

  // Streaming chat hook for real-time voice responses
  const { streamChat, cancelStream, isStreaming, streamingMessage } =
    useStreamingChat({
      onSentenceComplete: (sentence: string) => {
        console.log(`🎤 Queueing sentence for TTS: "${sentence}"`);
        // Only queue if in voice mode and not already processing too many
        if (voiceModeRef.current && sentenceQueue.length < 10) {
          setSentenceQueue((prev) => [...prev, sentence]);
        }
      },
      onComplete: (fullMessage: string) => {
        console.log(
          `✅ Streaming complete. Total length: ${fullMessage.length}`,
        );
      },
    });

  // Process sentence queue for TTS (one at a time, with proper synchronization)
  useEffect(() => {
    if (
      !isVoiceMode ||
      !isTTSSupported ||
      sentenceQueue.length === 0 ||
      isProcessingQueue ||
      isSpeaking
    ) {
      return;
    }

    const sentence = sentenceQueue[0];
    console.log(`🔊 Speaking sentence: "${sentence}"`);

    setIsProcessingQueue(true);

    speak(sentence, {
      onEnd: () => {
        console.log(`✅ Finished speaking, processing next in queue`);
        setSentenceQueue((prev) => prev.slice(1));
        setIsProcessingQueue(false);
      },
      onError: (event) => {
        // Only log real errors, not interruptions from user actions
        if (event.error !== "interrupted") {
          console.error(`❌ TTS Error:`, event);
          toast({
            title: "Speech Error",
            description: `Could not speak response: ${event.error || "Unknown error"}`,
            variant: "destructive",
          });
        } else {
          console.log(`⏸️ Speech interrupted (expected behavior)`);
        }
        setSentenceQueue((prev) => prev.slice(1));
        setIsProcessingQueue(false);
      },
    });
  }, [
    sentenceQueue,
    isProcessingQueue,
    isVoiceMode,
    isTTSSupported,
    isSpeaking,
    speak,
    toast,
  ]);

  // Keep voiceModeRef in sync with state
  useEffect(() => {
    voiceModeRef.current = isVoiceMode;
  }, [isVoiceMode]);

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    enabled: isOpen,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      // Use streaming for voice mode, regular for text mode
      if (isVoiceMode) {
        // Stop any ongoing speech and clear queue before new streaming
        stop();
        setSentenceQueue([]);
        setIsProcessingQueue(false);
        await streamChat(content, "user", "voice", "voice");
        return null; // Streaming handles the response
      } else {
        return await apiRequest("POST", "/api/messages", {
          content,
          role: "user",
          inputMode: "text",
          outputMode: "text",
        });
      }
    },
    onSuccess: () => {
      if (!isVoiceMode) {
        queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      }
      setMessage("");
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to send message";
      const isTokenError =
        errorMessage.includes("token") || errorMessage.includes("configured");

      toast({
        title: isTokenError ? "Setup Required" : "Error",
        description: isTokenError
          ? "AI responses require a GitHub token. Please configure GITHUB_TOKEN in your environment."
          : errorMessage,
        variant: "destructive",
      });
    },
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (messagesEndRef.current && isOpen) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  // Speak AI responses in BOTH text and voice modes
  useEffect(() => {
    console.log(`📊 TTS Effect Check:`, {
      isVoiceMode,
      isTTSSupported,
      isVoiceReady,
      messagesLength: messages.length,
      lastMessageRole:
        messages.length > 0 ? messages[messages.length - 1].role : "none",
      lastMessageId:
        messages.length > 0 ? messages[messages.length - 1].id : "none",
      lastSpokenMessageId,
    });

    if (!isTTSSupported) {
      console.log("❌ TTS Effect: TTS not supported");
      return;
    }
    if (!isVoiceReady) {
      console.log("⏳ TTS Effect: Voices not ready yet");
      return;
    }
    if (messages.length === 0) {
      console.log("📭 TTS Effect: No messages yet");
      return;
    }

    const lastMessage = messages[messages.length - 1];

    // Only speak assistant messages that haven't been spoken yet
    if (
      lastMessage.role === "assistant" &&
      lastMessage.id !== lastSpokenMessageId &&
      lastMessage.id !== "welcome"
    ) {
      console.log(`🎯 Attempting to speak message ID: ${lastMessage.id}`);
      console.log(
        `📝 Message content preview: "${lastMessage.content.substring(0, 100)}..."`,
      );
      speak(lastMessage.content, {
        onError: (event) => {
          console.error(`❌ TTS Error for message ${lastMessage.id}:`, event);
          toast({
            title: "Speech Error",
            description: `Could not speak response: ${event.error || "Unknown error"}`,
            variant: "destructive",
          });
        },
      });
      setLastSpokenMessageId(lastMessage.id);
    } else {
      console.log(`⏭️ Skipping speech:`, {
        isAssistant: lastMessage.role === "assistant",
        alreadySpoken: lastMessage.id === lastSpokenMessageId,
        isWelcome: lastMessage.id === "welcome",
      });
    }
  }, [
    messages,
    isTTSSupported,
    isVoiceReady,
    lastSpokenMessageId,
    speak,
    toast,
  ]);

  // Update speech recognition language when currentLanguage changes
  useEffect(() => {
    if (recognitionRef.current) {
      const newLocale = getSpeechRecognitionLocale();
      recognitionRef.current.lang = newLocale;
      console.log(`🔄 Updated recognition language to: ${newLocale}`);
    }
  }, [currentLanguage, getSpeechRecognitionLocale]);

  // Setup speech recognition (runs ONLY ONCE on mount)
  useEffect(() => {
    if (
      !("webkitSpeechRecognition" in window) &&
      !("SpeechRecognition" in window)
    ) {
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = getSpeechRecognitionLocale();
    console.log(
      `🎤 Speech recognition language set to: ${recognitionRef.current.lang} (Auto-detect: ${autoDetectLanguage})`,
    );

    recognitionRef.current.onresult = (event: any) => {
      const lastResultIndex = event.results.length - 1;
      const transcript = event.results[lastResultIndex][0].transcript;

      // Only process final results
      if (event.results[lastResultIndex].isFinal) {
        console.log("🎤 Final transcript:", transcript);

        // Auto-detect language from transcript (only if auto-detect is enabled)
        if (autoDetectRef.current) {
          const hasThaiCharacters = /[\u0E00-\u0E7F]/.test(transcript);
          const hasChineseCharacters = /[\u4E00-\u9FFF]/.test(transcript);
          const hasJapaneseCharacters = /[\u3040-\u309F\u30A0-\u30FF]/.test(
            transcript,
          );
          const hasKoreanCharacters = /[\uAC00-\uD7AF]/.test(transcript);
          const hasArabicCharacters = /[\u0600-\u06FF]/.test(transcript);
          const hasSpanishCharacters = /[áéíóúñü¿¡]/i.test(transcript);
          const hasFrenchCharacters = /[àâäæçéèêëïîôùûü]/i.test(transcript);
          const hasGermanCharacters = /[äöüß]/i.test(transcript);

          let detectedLang = "en";
          let detectedLocale = "en-US";

          if (hasThaiCharacters) {
            detectedLang = "th";
            detectedLocale = "th-TH";
            console.log("🌍 Auto-detected: Thai (ไทย)");
          } else if (hasChineseCharacters) {
            detectedLang = "zh";
            detectedLocale = "zh-CN";
            console.log("🌍 Auto-detected: Chinese (中文)");
          } else if (hasJapaneseCharacters) {
            detectedLang = "ja";
            detectedLocale = "ja-JP";
            console.log("🌍 Auto-detected: Japanese (日本語)");
          } else if (hasKoreanCharacters) {
            detectedLang = "ko";
            detectedLocale = "ko-KR";
            console.log("🌍 Auto-detected: Korean (한국어)");
          } else if (hasArabicCharacters) {
            detectedLang = "ar";
            detectedLocale = "ar-SA";
            console.log("🌍 Auto-detected: Arabic (العربية)");
          } else if (hasSpanishCharacters) {
            detectedLang = "es";
            detectedLocale = "es-ES";
            console.log("🌍 Auto-detected: Spanish (Español)");
          } else if (hasFrenchCharacters) {
            detectedLang = "fr";
            detectedLocale = "fr-FR";
            console.log("🌍 Auto-detected: French (Français)");
          } else if (hasGermanCharacters) {
            detectedLang = "de";
            detectedLocale = "de-DE";
            console.log("🌍 Auto-detected: German (Deutsch)");
          } else {
            detectedLang = "en";
            detectedLocale = "en-US";
            console.log("🌍 Auto-detected: English");
          }

          setDetectedLanguage(detectedLang);

          // Update app language if different
          if (detectedLang !== detectedLanguage) {
            console.log(
              `🔄 Switching language from ${detectedLanguage} to ${detectedLang}`,
            );
            changeLanguage(detectedLang as any);

            // Show toast notification
            toast({
              title: "Language Detected",
              description: `Switched to ${
                detectedLang === "th"
                  ? "Thai (ไทย)"
                  : detectedLang === "zh"
                    ? "Chinese (中文)"
                    : detectedLang === "ja"
                      ? "Japanese (日本語)"
                      : detectedLang === "ko"
                        ? "Korean (한국어)"
                        : detectedLang === "ar"
                          ? "Arabic (العربية)"
                          : detectedLang === "es"
                            ? "Spanish (Español)"
                            : detectedLang === "fr"
                              ? "French (Français)"
                              : detectedLang === "de"
                                ? "German (Deutsch)"
                                : "English"
              }`,
              duration: 2000,
            });
          }
        }

        setMessage(transcript);

        // Auto-send in voice mode - use ref to avoid stale closure
        if (voiceModeRef.current && transcript.trim()) {
          setTimeout(() => {
            sendMessageMutation.mutate(transcript);
            setMessage(""); // Clear input after sending
          }, 500);
        }
      }
    };

    recognitionRef.current.onerror = (event: any) => {
      setIsListening(false);

      // Handle specific error types
      const errorMessages: Record<string, string> = {
        "no-speech": "No speech detected. Please try again.",
        "audio-capture":
          "Microphone not accessible. Check your device settings.",
        "not-allowed":
          "Microphone permission denied. Please allow microphone access.",
        network: "Network error. Check your internet connection.",
        aborted: "Speech recognition aborted.",
      };

      const description =
        errorMessages[event.error] ||
        "Could not recognize speech. Please try again.";

      toast({
        title: "Voice Recognition Error",
        description,
        variant: "destructive",
      });
    };

    recognitionRef.current.onend = () => {
      // Auto-restart in voice mode
      if (voiceModeRef.current && isListening) {
        console.log("🔄 Speech recognition ended, restarting...");
        try {
          recognitionRef.current?.start();
        } catch (e) {
          console.log("⚠️ Recognition already started");
        }
      } else {
        setIsListening(false);
      }
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast]); // ONLY toast dependency - mutation accessed via closure

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const checkMicrophonePermission = async (): Promise<boolean> => {
    try {
      // Check if Permissions API is available
      if ("permissions" in navigator) {
        const result = await navigator.permissions.query({
          name: "microphone" as PermissionName,
        });
        return result.state === "granted";
      }
      // Fallback: assume permission will be requested
      return true;
    } catch (error) {
      console.warn("Permission API not available:", error);
      return true; // Assume we can try, browser will prompt
    }
  };

  const handleVoiceInput = async () => {
    if (!recognitionRef.current) {
      toast({
        title: "Not Supported",
        description:
          "Voice recognition is not supported in your browser. Please use Chrome, Edge, or Safari.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    // Stop speaking if currently speaking
    if (isSpeaking) {
      stop();
    }

    // Check microphone permission
    const hasPermission = await checkMicrophonePermission();
    if (!hasPermission) {
      toast({
        title: "Microphone Access Required",
        description:
          "Please allow microphone access in your browser settings to use voice input.",
        variant: "destructive",
      });
      return;
    }

    try {
      recognitionRef.current.start();
      setIsListening(true);
    } catch (error: any) {
      console.error("Speech recognition start error:", error);

      let errorMessage = "Could not start voice recognition.";
      if (error.message?.includes("already started")) {
        errorMessage = "Voice recognition is already active. Please wait.";
      } else if (error.message?.includes("not-allowed")) {
        errorMessage =
          "Microphone permission denied. Please check your browser settings.";
      }

      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    }
  };

  const handleToggleSpeaking = () => {
    if (isSpeaking) {
      stop();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceModeToggle = async (enabled: boolean) => {
    setIsVoiceMode(enabled);

    if (enabled) {
      // Auto-start listening when voice mode is enabled
      if (recognitionRef.current && !isListening) {
        try {
          recognitionRef.current.start();
          setIsListening(true);
          console.log("🎤 Auto-started listening in voice mode");
        } catch (error) {
          console.log("⚠️ Could not auto-start recognition:", error);
        }
      }

      if (isTTSSupported) {
        toast({
          title: "Voice Mode Activated",
          description:
            "🌍 Auto language detection enabled - speak in any language!",
        });
      } else {
        toast({
          title: "Limited Voice Support",
          description:
            "Voice input available, but text-to-speech is not supported in your browser.",
          variant: "destructive",
        });
      }
    } else {
      // Stop any ongoing speech when switching modes
      if (isSpeaking) {
        stop();
      }
    }
  };

  const welcomeMessage: Message = {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I'm your Vox Assistant. You can type or speak to me. How can I help you today?",
    timestamp: new Date(),
    inputMode: null,
    outputMode: null,
  };

  const allMessages = messages.length === 0 ? [welcomeMessage] : messages;

  return (
    <div className="fixed bottom-6 right-6 z-50" data-testid="chat-widget">
      <Button
        onClick={() => setIsOpen(!isOpen)}
        size="icon"
        className="h-14 w-14 rounded-full bg-gradient-to-r from-primary to-primary shadow-2xl hover:scale-110 transition-transform duration-300"
        data-testid="button-chat-toggle"
      >
        <MessageCircle className="h-6 w-6" />
        {!isOpen && (
          <Badge
            className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 animate-bounce-gentle bg-destructive text-destructive-foreground"
            data-testid="badge-notification"
          >
            1
          </Badge>
        )}
      </Button>

      {isOpen && (
        <div
          className="absolute bottom-20 right-0 w-96 h-[600px] bg-card rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-slide-up border border-border"
          data-testid="chat-container"
        >
          <div className="bg-gradient-to-r from-primary to-primary text-primary-foreground">
            <div className="p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div
                    className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                      isSpeaking
                        ? "bg-chart-2 animate-pulse"
                        : "bg-status-online"
                    }`}
                  />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">Vox Assistant</h3>
                    <Badge variant="secondary" className="text-xs">
                      {getLanguageFlag()} {getLanguageDisplayName()}
                    </Badge>
                  </div>
                  <p className="text-xs opacity-90">
                    {isSpeaking
                      ? "Speaking..."
                      : isListening
                        ? "Listening..."
                        : autoDetectLanguage
                          ? "Auto-detecting language"
                          : "Manual language mode"}
                  </p>
                </div>
              </div>
              <div className="flex gap-1">
                {/* Voice Settings */}
                {isTTSSupported && (
                  <VoiceSettings
                    settings={voiceSettings}
                    voices={voices}
                    onSettingsChange={updateSettings}
                    onTestVoice={() => {
                      speak(
                        "Hello! This is a test of the voice settings. How do I sound?",
                      );
                    }}
                    isVoiceReady={isVoiceReady}
                  />
                )}
                {isSpeaking && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleToggleSpeaking}
                    className="hover:bg-white/20 rounded-lg text-primary-foreground"
                    data-testid="button-stop-speaking"
                  >
                    <VolumeX className="h-5 w-5" />
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setIsOpen(false)}
                  className="hover:bg-white/20 rounded-lg text-primary-foreground"
                  data-testid="button-close-chat"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            {/* Voice Progress Indicator */}
            {isSpeaking && totalChunks > 1 && (
              <div className="px-4 pb-2">
                <div className="flex items-center gap-2 text-xs text-white/70">
                  <Volume2 className="h-3 w-3" />
                  <span>
                    Speaking part {currentChunk} of {totalChunks}
                  </span>
                </div>
                <Progress value={voiceProgress} className="h-1 mt-1" />
              </div>
            )}

            {/* Language Controls */}
            <div className="px-4 pb-3 border-t border-white/10">
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-2 flex-1">
                  <Languages className="h-4 w-4 opacity-90" />
                  <Select
                    value={currentLanguage}
                    onValueChange={(value) => {
                      changeLanguage(value as any);
                      if (recognitionRef.current) {
                        recognitionRef.current.lang =
                          getSpeechRecognitionLocale(value as any);
                        console.log(
                          `🌐 Manual language change to: ${value} (${recognitionRef.current.lang})`,
                        );
                      }
                    }}
                    disabled={autoDetectLanguage}
                  >
                    <SelectTrigger className="h-8 text-xs bg-white/10 border-white/20 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en">🇺🇸 English</SelectItem>
                      <SelectItem value="th">🇹🇭 ไทย (Thai)</SelectItem>
                      <SelectItem value="es">🇪🇸 Español</SelectItem>
                      <SelectItem value="fr">🇫🇷 Français</SelectItem>
                      <SelectItem value="de">🇩🇪 Deutsch</SelectItem>
                      <SelectItem value="zh">🇨🇳 中文</SelectItem>
                      <SelectItem value="ja">🇯🇵 日本語</SelectItem>
                      <SelectItem value="ko">🇰🇷 한국어</SelectItem>
                      <SelectItem value="pt">🇵🇹 Português</SelectItem>
                      <SelectItem value="ru">🇷🇺 Русский</SelectItem>
                      <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                      <SelectItem value="hi">🇮🇳 हिन्दी</SelectItem>
                      <SelectItem value="it">🇮🇹 Italiano</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    id="auto-detect"
                    checked={autoDetectLanguage}
                    onCheckedChange={setAutoDetectLanguage}
                    className="data-[state=checked]:bg-white/30"
                  />
                  <Label
                    htmlFor="auto-detect"
                    className="text-xs cursor-pointer opacity-90 whitespace-nowrap"
                  >
                    Auto
                  </Label>
                </div>
              </div>
              {autoDetectLanguage && (
                <p className="text-[10px] opacity-75 mt-1.5 leading-tight">
                  💡 Speak naturally - language will be detected from your
                  speech
                </p>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
            {allMessages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {isStreaming && streamingMessage.content && (
              <div className="flex items-start gap-3 animate-fade-in">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-4 h-4 text-white" />
                </div>
                <div className="bg-card text-card-foreground rounded-lg p-3 max-w-[80%] shadow-sm">
                  <p className="text-sm">{streamingMessage.content}</p>
                  {!streamingMessage.isComplete && (
                    <span className="inline-block w-2 h-4 ml-1 bg-primary animate-pulse" />
                  )}
                </div>
              </div>
            )}
            {sendMessageMutation.isPending && !isStreaming && (
              <div className="flex items-start gap-3 animate-fade-in">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                </div>
                <div className="bg-card text-card-foreground rounded-lg p-3 max-w-[80%] shadow-sm">
                  <p className="text-sm text-muted-foreground">Thinking...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {isListening && <VoiceVisualization />}

          {isSpeaking && !isListening && (
            <div
              className="border-t border-border bg-card p-4"
              data-testid="speaking-indicator"
            >
              <div className="flex items-center justify-center gap-2">
                <Volume2 className="h-5 w-5 text-chart-2 animate-pulse" />
                <p className="text-sm text-muted-foreground">
                  Speaking response...
                </p>
              </div>
            </div>
          )}

          <div className="bg-card border-t border-border p-4">
            {isVoiceMode ? (
              // Voice Mode - Voice-only interface
              <div className="space-y-4">
                <div className="flex flex-col items-center gap-4">
                  <Button
                    size="lg"
                    onClick={handleVoiceInput}
                    className={`w-full h-16 rounded-xl text-lg font-semibold transition-all duration-300 ${
                      isListening
                        ? "bg-destructive hover:bg-destructive/90 text-destructive-foreground animate-pulse"
                        : "bg-gradient-to-r from-primary to-primary hover:scale-105"
                    }`}
                    data-testid="button-voice-input"
                    disabled={sendMessageMutation.isPending || isStreaming}
                  >
                    <Mic className="h-6 w-6 mr-2" />
                    {isListening ? "Stop Recording" : "Tap to Speak"}
                  </Button>

                  <p className="text-sm text-center text-muted-foreground">
                    {isTTSSupported
                      ? "🎤 Voice conversation mode - I'll speak back to you"
                      : "🎤 Voice input only - text-to-speech unavailable"}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleVoiceModeToggle(false)}
                    className="flex-1 rounded-lg"
                    data-testid="button-text-mode"
                  >
                    <Type className="w-4 h-4 mr-1" />
                    Switch to Text Mode
                  </Button>
                </div>
              </div>
            ) : (
              // Text Mode - Traditional text input
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={handleVoiceInput}
                    className={`rounded-lg ${isListening ? "bg-destructive text-destructive-foreground" : ""}`}
                    data-testid="button-voice-input-text-mode"
                    disabled={sendMessageMutation.isPending || isStreaming}
                  >
                    <Mic className="h-5 w-5" />
                  </Button>

                  <Input
                    type="text"
                    placeholder="Type your message..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    className="flex-1 bg-secondary border-0 focus-visible:ring-2 focus-visible:ring-ring"
                    data-testid="input-message"
                    disabled={
                      sendMessageMutation.isPending ||
                      isListening ||
                      isStreaming
                    }
                  />

                  <Button
                    size="icon"
                    onClick={handleSendMessage}
                    disabled={
                      !message.trim() ||
                      sendMessageMutation.isPending ||
                      isListening ||
                      isStreaming
                    }
                    className="rounded-lg"
                    data-testid="button-send"
                  >
                    <Send className="h-5 w-5" />
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleVoiceModeToggle(true)}
                    className="flex-1 rounded-lg"
                    data-testid="button-voice-mode"
                  >
                    <Mic className="w-4 h-4 mr-1" />
                    Switch to Voice Mode
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

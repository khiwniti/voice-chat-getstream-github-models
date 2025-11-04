import { useState, useRef, useEffect } from "react";
import { MessageCircle, X, Mic, Send, Type, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ChatMessage } from "./ChatMessage";
import { VoiceVisualization } from "./VoiceVisualization";
import { type Message } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

export function ChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [lastSpokenMessageId, setLastSpokenMessageId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const { toast } = useToast();
  const { speak, stop, isSpeaking, isSupported: isTTSSupported } = useSpeechSynthesis();

  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    enabled: isOpen,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest("POST", "/api/messages", { content, role: "user" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      setMessage("");
    },
    onError: (error: any) => {
      const errorMessage = error.message || "Failed to send message";
      const isTokenError = errorMessage.includes("token") || errorMessage.includes("configured");
      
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

  // Speak AI responses in voice mode
  useEffect(() => {
    if (!isVoiceMode || !isTTSSupported || messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    
    // Only speak assistant messages that haven't been spoken yet
    if (
      lastMessage.role === "assistant" && 
      lastMessage.id !== lastSpokenMessageId &&
      lastMessage.id !== "welcome"
    ) {
      speak(lastMessage.content);
      setLastSpokenMessageId(lastMessage.id);
    }
  }, [messages, isVoiceMode, isTTSSupported, lastSpokenMessageId, speak]);

  // Setup speech recognition
  useEffect(() => {
    if (!("webkitSpeechRecognition" in window) && !("SpeechRecognition" in window)) {
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    recognitionRef.current.continuous = false;
    recognitionRef.current.interimResults = false;
    recognitionRef.current.lang = "en-US";

    recognitionRef.current.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setMessage(transcript);
      setIsListening(false);
      
      // Auto-send in voice mode
      if (isVoiceMode && transcript.trim()) {
        setTimeout(() => {
          sendMessageMutation.mutate(transcript);
        }, 500);
      }
    };

    recognitionRef.current.onerror = () => {
      setIsListening(false);
      toast({
        title: "Voice Recognition Error",
        description: "Could not recognize speech. Please try again.",
        variant: "destructive",
      });
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
    };

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [toast, isVoiceMode, sendMessageMutation]);

  const handleSendMessage = () => {
    if (!message.trim()) return;
    sendMessageMutation.mutate(message);
  };

  const handleVoiceInput = () => {
    if (!recognitionRef.current) {
      toast({
        title: "Not Supported",
        description: "Voice recognition is not supported in your browser.",
        variant: "destructive",
      });
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      // Stop speaking if currently speaking
      if (isSpeaking) {
        stop();
      }
      
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (error) {
        toast({
          title: "Error",
          description: "Could not start voice recognition.",
          variant: "destructive",
        });
      }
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

  const handleVoiceModeToggle = (enabled: boolean) => {
    setIsVoiceMode(enabled);
    
    if (enabled && isTTSSupported) {
      toast({
        title: "Voice Mode Activated",
        description: "Speak your message and I'll respond with voice!",
      });
    } else if (enabled && !isTTSSupported) {
      toast({
        title: "Limited Voice Support",
        description: "Voice input available, but text-to-speech is not supported in your browser.",
        variant: "destructive",
      });
    }
    
    // Stop any ongoing speech when switching modes
    if (!enabled && isSpeaking) {
      stop();
    }
  };

  const welcomeMessage: Message = {
    id: "welcome",
    role: "assistant",
    content: "Hello! I'm your Vox Assistant. You can type or speak to me. How can I help you today?",
    timestamp: new Date(),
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
          <div className="bg-gradient-to-r from-primary to-primary text-primary-foreground p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                  isSpeaking ? "bg-chart-2 animate-pulse" : "bg-status-online"
                }`} />
              </div>
              <div>
                <h3 className="font-semibold">Vox Assistant</h3>
                <p className="text-xs opacity-90">
                  {isSpeaking ? "Speaking..." : isListening ? "Listening..." : "Always here to help"}
                </p>
              </div>
            </div>
            <div className="flex gap-1">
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

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background">
            {allMessages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} />
            ))}
            {sendMessageMutation.isPending && (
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
            <div className="border-t border-border bg-card p-4" data-testid="speaking-indicator">
              <div className="flex items-center justify-center gap-2">
                <Volume2 className="h-5 w-5 text-chart-2 animate-pulse" />
                <p className="text-sm text-muted-foreground">Speaking response...</p>
              </div>
            </div>
          )}

          <div className="bg-card border-t border-border p-4">
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="icon"
                onClick={handleVoiceInput}
                className={`rounded-lg ${isListening ? "bg-destructive text-destructive-foreground" : ""}`}
                data-testid="button-voice-input"
                disabled={sendMessageMutation.isPending}
              >
                <Mic className="h-5 w-5" />
              </Button>

              <Input
                type="text"
                placeholder={isVoiceMode ? "Click mic to speak..." : "Type your message..."}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1 bg-secondary border-0 focus-visible:ring-2 focus-visible:ring-ring"
                data-testid="input-message"
                disabled={sendMessageMutation.isPending || isListening}
              />

              <Button
                size="icon"
                onClick={handleSendMessage}
                disabled={!message.trim() || sendMessageMutation.isPending || isListening}
                className="rounded-lg"
                data-testid="button-send"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex gap-2 mt-3">
              <Button
                variant={!isVoiceMode ? "default" : "secondary"}
                size="sm"
                onClick={() => handleVoiceModeToggle(false)}
                className="flex-1 rounded-lg"
                data-testid="button-text-mode"
              >
                <Type className="w-4 h-4 mr-1" />
                Text Mode
              </Button>
              <Button
                variant={isVoiceMode ? "default" : "secondary"}
                size="sm"
                onClick={() => handleVoiceModeToggle(true)}
                className="flex-1 rounded-lg"
                data-testid="button-voice-mode"
              >
                <Mic className="w-4 h-4 mr-1" />
                Voice Mode
              </Button>
            </div>
            
            {isVoiceMode && (
              <p className="text-xs text-center text-muted-foreground mt-2">
                {isTTSSupported ? "Voice-to-voice conversation enabled" : "Voice input only - TTS not supported"}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

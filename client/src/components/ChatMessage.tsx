import { Bot, User, Mic, Type } from "lucide-react";
import { type Message } from "@shared/schema";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isBot = message.role === "assistant";
  const isVoiceMessage = message.inputMode === "voice" || message.outputMode === "voice";

  return (
    <div
      className={`flex items-start gap-3 animate-fade-in ${!isBot ? "flex-row-reverse" : ""}`}
      data-testid={`message-${message.role}-${message.id}`}
    >
      {isBot && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarFallback className="bg-primary text-primary-foreground">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}

      <div
        className={`rounded-lg p-3 max-w-[80%] shadow-sm ${
          isBot
            ? "bg-card text-card-foreground"
            : "bg-primary text-primary-foreground ml-auto"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap break-words">{message.content}</p>

        {/* Mode indicator badge */}
        {isVoiceMessage && (
          <div className="flex items-center gap-1 mt-2 pt-2 border-t border-border/50">
            <Mic className="h-3 w-3 opacity-60" />
            <span className="text-xs opacity-60">Voice message</span>
          </div>
        )}
      </div>

      {!isBot && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarFallback className="bg-accent text-accent-foreground">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}

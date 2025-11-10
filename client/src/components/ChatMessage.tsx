import { Bot, User, Mic, Type, Sparkles, Search } from "lucide-react";
import { type Message } from "@shared/schema";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { GenerativeUI } from "./GenerativeUI";

interface ChatMessageProps {
  message: Message;
  usedElevenLabs?: boolean;
  usedResearch?: boolean;
}

export function ChatMessage({
  message,
  usedElevenLabs,
  usedResearch,
}: ChatMessageProps) {
  const isBot = message.role === "assistant";
  const isVoiceMessage =
    message.inputMode === "voice" || message.outputMode === "voice";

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
        {/* Render content with generative UI for AI messages */}
        {isBot ? (
          <GenerativeUI content={message.content} />
        ) : (
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>
        )}

        {/* Feature indicators */}
        {(isVoiceMessage || usedElevenLabs || usedResearch) && (
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50 flex-wrap">
            {/* Voice message indicator */}
            {isVoiceMessage && (
              <Badge variant="outline" className="text-xs gap-1">
                <Mic className="h-3 w-3" />
                <span>Voice</span>
              </Badge>
            )}

            {/* ElevenLabs premium voice indicator */}
            {usedElevenLabs && (
              <Badge
                variant="outline"
                className="text-xs gap-1 bg-purple-50 border-purple-200 text-purple-700"
              >
                <Sparkles className="h-3 w-3" />
                <span>Premium Voice</span>
              </Badge>
            )}

            {/* Web research indicator */}
            {usedResearch && (
              <Badge
                variant="outline"
                className="text-xs gap-1 bg-blue-50 border-blue-200 text-blue-700"
              >
                <Search className="h-3 w-3" />
                <span>Web Research</span>
              </Badge>
            )}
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

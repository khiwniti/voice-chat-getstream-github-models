import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Settings, Volume2, Gauge, Music } from "lucide-react";
import { VoiceSettings as VoiceSettingsType } from "@/hooks/useSpeechSynthesis";

interface VoiceSettingsProps {
  settings: VoiceSettingsType;
  voices: SpeechSynthesisVoice[];
  onSettingsChange: (settings: Partial<VoiceSettingsType>) => void;
  onTestVoice: () => void;
  isVoiceReady: boolean;
}

export function VoiceSettings({
  settings,
  voices,
  onSettingsChange,
  onTestVoice,
  isVoiceReady,
}: VoiceSettingsProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Group voices by language for better organization
  const groupedVoices = voices.reduce(
    (acc, voice) => {
      const langCode = voice.lang.split("-")[0];
      if (!acc[langCode]) {
        acc[langCode] = [];
      }
      acc[langCode].push(voice);
      return acc;
    },
    {} as Record<string, SpeechSynthesisVoice[]>,
  );

  const selectedVoice = voices.find((v) => v.voiceURI === settings.voice);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          title="Voice Settings"
        >
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Voice Settings</DialogTitle>
          <DialogDescription>
            Customize how the AI assistant sounds when speaking
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Voice Selector */}
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Music className="h-4 w-4" />
              Voice
            </Label>
            <Select
              value={settings.voice || "default"}
              onValueChange={(value) =>
                onSettingsChange({
                  voice: value === "default" ? null : value,
                })
              }
              disabled={!isVoiceReady || voices.length === 0}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a voice">
                  {selectedVoice
                    ? `${selectedVoice.name} (${selectedVoice.lang})`
                    : "Default Voice"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent className="max-h-[300px]">
                <SelectItem value="default">Default Voice</SelectItem>
                {Object.entries(groupedVoices).map(([langCode, voiceList]) => (
                  <div key={langCode}>
                    <div className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                      {langCode.toUpperCase()}
                    </div>
                    {voiceList.map((voice) => (
                      <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
                        {voice.name} ({voice.lang})
                        {voice.localService ? " 🔷" : " ☁️"}
                      </SelectItem>
                    ))}
                  </div>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              🔷 = Local • ☁️ = Online
              {!isVoiceReady && " • Loading voices..."}
            </p>
          </div>

          {/* Speed/Rate Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Gauge className="h-4 w-4" />
                Speed
              </Label>
              <span className="text-sm text-muted-foreground">
                {settings.rate.toFixed(1)}x
              </span>
            </div>
            <Slider
              value={[settings.rate]}
              onValueChange={(value) => onSettingsChange({ rate: value[0] })}
              min={0.5}
              max={2.0}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Slower (0.5x)</span>
              <span>Normal (1.0x)</span>
              <span>Faster (2.0x)</span>
            </div>
          </div>

          {/* Pitch Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Music className="h-4 w-4" />
                Pitch
              </Label>
              <span className="text-sm text-muted-foreground">
                {settings.pitch.toFixed(1)}
              </span>
            </div>
            <Slider
              value={[settings.pitch]}
              onValueChange={(value) => onSettingsChange({ pitch: value[0] })}
              min={0.5}
              max={2.0}
              step={0.1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Lower (0.5)</span>
              <span>Normal (1.0)</span>
              <span>Higher (2.0)</span>
            </div>
          </div>

          {/* Volume Slider */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Volume2 className="h-4 w-4" />
                Volume
              </Label>
              <span className="text-sm text-muted-foreground">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <Slider
              value={[settings.volume]}
              onValueChange={(value) => onSettingsChange({ volume: value[0] })}
              min={0}
              max={1.0}
              step={0.05}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Muted (0%)</span>
              <span>Half (50%)</span>
              <span>Full (100%)</span>
            </div>
          </div>

          {/* Test Voice Button */}
          <div className="pt-2">
            <Button
              onClick={onTestVoice}
              variant="outline"
              className="w-full"
              disabled={!isVoiceReady}
            >
              <Volume2 className="mr-2 h-4 w-4" />
              Test Voice
            </Button>
          </div>

          {/* Reset to Defaults */}
          <div className="pt-2 border-t">
            <Button
              onClick={() =>
                onSettingsChange({
                  rate: 1.0,
                  pitch: 1.0,
                  volume: 1.0,
                  voice: null,
                })
              }
              variant="ghost"
              className="w-full text-sm"
            >
              Reset to Defaults
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

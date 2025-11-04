export function VoiceVisualization() {
  const bars = [
    { height: "h-5", delay: "0ms" },
    { height: "h-7", delay: "100ms" },
    { height: "h-6", delay: "200ms" },
    { height: "h-9", delay: "300ms" },
    { height: "h-7", delay: "400ms" },
    { height: "h-8", delay: "500ms" },
    { height: "h-5", delay: "600ms" },
  ];

  return (
    <div className="border-t border-border bg-card p-4" data-testid="voice-visualization">
      <div className="flex items-center justify-center gap-1">
        {bars.map((bar, index) => (
          <div
            key={index}
            className={`w-1 bg-primary rounded animate-wave ${bar.height}`}
            style={{ animationDelay: bar.delay }}
          />
        ))}
      </div>
      <p className="text-center text-sm text-muted-foreground mt-2">Listening...</p>
    </div>
  );
}

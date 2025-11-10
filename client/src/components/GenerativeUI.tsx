import React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  LineChart,
  BarChart,
  Activity,
  TrendingUp,
  TrendingDown,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Info,
  Lightbulb,
  Search,
  Calendar,
  MapPin,
  DollarSign,
} from "lucide-react";

// ============================================================================
// Type Definitions
// ============================================================================

export interface GenerativeUIProps {
  content: string;
  type?: "text" | "card" | "list" | "table" | "chart" | "weather" | "search" | "action";
}

export interface CardData {
  title: string;
  description?: string;
  content: string;
  icon?: string;
  color?: string;
}

export interface ListItem {
  id?: string;
  text: string;
  icon?: string;
  checked?: boolean;
}

export interface TableData {
  headers: string[];
  rows: string[][];
}

export interface ChartData {
  label: string;
  value: number;
  color?: string;
}

export interface WeatherData {
  location: string;
  temperature: number;
  condition: string;
  humidity?: number;
  wind?: string;
}

export interface SearchResult {
  title: string;
  url: string;
  snippet: string;
  date?: string;
}

export interface ActionButton {
  label: string;
  action: string;
  variant?: "default" | "secondary" | "outline" | "destructive";
}

// ============================================================================
// Parser - Detect and extract structured data from AI responses
// ============================================================================

export function parseGenerativeContent(content: string): {
  type: string;
  data: any;
  remaining: string;
} | null {
  // Check for JSON blocks (for structured data)
  const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
  if (jsonMatch) {
    try {
      const data = JSON.parse(jsonMatch[1]);
      const remaining = content.replace(jsonMatch[0], "").trim();
      return { type: data.type || "card", data, remaining };
    } catch (e) {
      console.error("Failed to parse JSON:", e);
    }
  }

  // Check for weather queries
  const weatherMatch = content.match(/Weather in ([^:]+):\s*(\d+)°[CF]?\s*[-,]\s*(.+)/i);
  if (weatherMatch) {
    return {
      type: "weather",
      data: {
        location: weatherMatch[1].trim(),
        temperature: parseInt(weatherMatch[2]),
        condition: weatherMatch[3].trim(),
      },
      remaining: content.replace(weatherMatch[0], "").trim(),
    };
  }

  // Check for lists (bullet points or numbered)
  const listMatch = content.match(/(?:^|\n)(?:[•\-\*]|\d+\.)\s+.+(?:\n(?:[•\-\*]|\d+\.)\s+.+)*/gm);
  if (listMatch && listMatch[0]) {
    const items = listMatch[0]
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => ({
        text: line.replace(/^[•\-\*\d]+[.\)]\s*/, "").trim(),
      }));

    if (items.length >= 3) {
      return {
        type: "list",
        data: { items },
        remaining: content.replace(listMatch[0], "").trim(),
      };
    }
  }

  // Check for sources/references
  const sourcesMatch = content.match(/(?:Sources?|References?):\s*([\s\S]*?)(?:\n\n|$)/i);
  if (sourcesMatch) {
    const urlRegex = /(?:\d+\.\s*)?(.+?):\s*(https?:\/\/[^\s]+)/g;
    const sources: SearchResult[] = [];
    let match;

    while ((match = urlRegex.exec(sourcesMatch[1])) !== null) {
      sources.push({
        title: match[1].trim(),
        url: match[2].trim(),
        snippet: "",
      });
    }

    if (sources.length > 0) {
      return {
        type: "search",
        data: { results: sources },
        remaining: content.replace(sourcesMatch[0], "").trim(),
      };
    }
  }

  return null;
}

// ============================================================================
// Card Component
// ============================================================================

export function InfoCard({ data }: { data: CardData }) {
  const getIcon = () => {
    switch (data.icon) {
      case "info": return <Info className="h-5 w-5" />;
      case "lightbulb": return <Lightbulb className="h-5 w-5" />;
      case "check": return <CheckCircle className="h-5 w-5" />;
      case "alert": return <AlertCircle className="h-5 w-5" />;
      case "trend-up": return <TrendingUp className="h-5 w-5" />;
      case "trend-down": return <TrendingDown className="h-5 w-5" />;
      default: return <Info className="h-5 w-5" />;
    }
  };

  return (
    <Card className={`my-4 border-l-4 ${data.color || "border-l-blue-500"}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          {data.icon && (
            <div className={`p-2 rounded-lg ${data.color || "bg-blue-100 text-blue-600"}`}>
              {getIcon()}
            </div>
          )}
          <div>
            <CardTitle className="text-lg">{data.title}</CardTitle>
            {data.description && (
              <CardDescription>{data.description}</CardDescription>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
          {data.content}
        </p>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// List Component
// ============================================================================

export function InteractiveList({ data }: { data: { items: ListItem[] } }) {
  return (
    <Card className="my-4">
      <CardContent className="pt-6">
        <ul className="space-y-2">
          {data.items.map((item, index) => (
            <li key={index} className="flex items-start gap-3">
              <div className="mt-0.5">
                {item.checked !== undefined ? (
                  item.checked ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-gray-300" />
                  )
                ) : (
                  <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5" />
                )}
              </div>
              <span className="text-sm flex-1">{item.text}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Table Component
// ============================================================================

export function DataTable({ data }: { data: TableData }) {
  return (
    <Card className="my-4 overflow-hidden">
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                {data.headers.map((header, index) => (
                  <TableHead key={index} className="font-semibold">
                    {header}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.rows.map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <TableCell key={cellIndex} className="text-sm">
                      {cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Chart Component (Simple Bar Chart)
// ============================================================================

export function SimpleChart({ data }: { data: { items: ChartData[] } }) {
  const maxValue = Math.max(...data.items.map((item) => item.value));

  return (
    <Card className="my-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Data Visualization
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.items.map((item, index) => (
          <div key={index} className="space-y-1">
            <div className="flex justify-between text-sm">
              <span className="font-medium">{item.label}</span>
              <span className="text-muted-foreground">{item.value}</span>
            </div>
            <Progress
              value={(item.value / maxValue) * 100}
              className="h-2"
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Weather Component
// ============================================================================

export function WeatherCard({ data }: { data: WeatherData }) {
  return (
    <Card className="my-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span className="text-sm font-medium">{data.location}</span>
            </div>
            <div className="text-5xl font-bold">{data.temperature}°</div>
            <p className="text-lg capitalize">{data.condition}</p>
          </div>
          <div className="text-right space-y-2 text-sm text-muted-foreground">
            {data.humidity !== undefined && (
              <div>Humidity: {data.humidity}%</div>
            )}
            {data.wind && <div>Wind: {data.wind}</div>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Search Results Component
// ============================================================================

export function SearchResults({ data }: { data: { results: SearchResult[] } }) {
  return (
    <Card className="my-4">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Search className="h-5 w-5" />
          Sources & References
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.results.map((result, index) => (
          <div key={index} className="flex items-start gap-3 group">
            <Badge variant="outline" className="mt-1">
              {index + 1}
            </Badge>
            <div className="flex-1 min-w-0">
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-sm hover:underline flex items-center gap-1 group-hover:text-blue-600 transition-colors"
              >
                {result.title}
                <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
              </a>
              {result.snippet && (
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                  {result.snippet}
                </p>
              )}
              {result.date && (
                <div className="flex items-center gap-1 mt-1 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" />
                  <span>{result.date}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// Action Buttons Component
// ============================================================================

export function ActionButtons({ data }: { data: { actions: ActionButton[] } }) {
  return (
    <div className="flex flex-wrap gap-2 my-4">
      {data.actions.map((action, index) => (
        <Button
          key={index}
          variant={action.variant || "default"}
          size="sm"
          onClick={() => {
            console.log("Action triggered:", action.action);
            // Implement action handling here
          }}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
}

// ============================================================================
// Main Generative UI Component
// ============================================================================

export function GenerativeUI({ content, type = "text" }: GenerativeUIProps) {
  // Parse content for structured data
  const parsed = parseGenerativeContent(content);

  if (!parsed) {
    // Fallback to plain text
    return (
      <div className="prose prose-sm max-w-none">
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    );
  }

  // Render the remaining text
  const remainingText = parsed.remaining && (
    <div className="prose prose-sm max-w-none mb-4">
      <p className="whitespace-pre-wrap">{parsed.remaining}</p>
    </div>
  );

  // Render based on detected type
  switch (parsed.type) {
    case "card":
      return (
        <>
          {remainingText}
          <InfoCard data={parsed.data} />
        </>
      );

    case "list":
      return (
        <>
          {remainingText}
          <InteractiveList data={parsed.data} />
        </>
      );

    case "table":
      return (
        <>
          {remainingText}
          <DataTable data={parsed.data} />
        </>
      );

    case "chart":
      return (
        <>
          {remainingText}
          <SimpleChart data={parsed.data} />
        </>
      );

    case "weather":
      return (
        <>
          {remainingText}
          <WeatherCard data={parsed.data} />
        </>
      );

    case "search":
      return (
        <>
          {remainingText}
          <SearchResults data={parsed.data} />
        </>
      );

    case "actions":
      return (
        <>
          {remainingText}
          <ActionButtons data={parsed.data} />
        </>
      );

    default:
      return (
        <div className="prose prose-sm max-w-none">
          <p className="whitespace-pre-wrap">{content}</p>
        </div>
      );
  }
}

// ============================================================================
// Utility: Render AI message with generative UI
// ============================================================================

export function renderAIMessage(content: string): React.ReactNode {
  return <GenerativeUI content={content} />;
}

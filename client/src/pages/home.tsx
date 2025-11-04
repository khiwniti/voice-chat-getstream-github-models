import { Mic, MessageCircle, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChatWidget } from "@/components/ChatWidget";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Home() {
  const features = [
    {
      icon: Mic,
      title: "Voice Input",
      description: "Speak naturally and get instant responses with our advanced voice recognition.",
      color: "text-primary",
    },
    {
      icon: MessageCircle,
      title: "Text Chat",
      description: "Switch seamlessly between voice and text for flexible communication.",
      color: "text-chart-2",
    },
    {
      icon: Users,
      title: "Human in Loop",
      description: "Get human assistance when AI isn't enough for complex queries.",
      color: "text-chart-3",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="container mx-auto px-4 py-8">
        <header className="text-center mb-12 pt-8">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4 font-heading" data-testid="text-hero-title">
            Welcome to Vox Assistant
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto" data-testid="text-hero-subtitle">
            Experience the future of voice and text interaction
          </p>
        </header>

        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-12">
          {features.map((feature, index) => (
            <Card
              key={index}
              className="transform transition-transform hover:scale-105 hover-elevate"
              data-testid={`card-feature-${index}`}
            >
              <CardHeader>
                <div className={`${feature.color} mb-4`}>
                  <feature.icon className="w-12 h-12" />
                </div>
                <CardTitle className="text-xl font-semibold">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-muted-foreground">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>

        <footer className="max-w-6xl mx-auto mt-20 py-12 border-t border-border">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-foreground mb-3">Quick Links</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">About</a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">Privacy Policy</a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">Terms of Service</a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">Contact</a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-foreground mb-3">Stay Connected</h3>
              <p className="text-sm text-muted-foreground mb-3">
                Get updates about new features and improvements
              </p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-3 py-2 bg-secondary rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  data-testid="input-newsletter"
                />
                <button
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium hover-elevate active-elevate-2"
                  data-testid="button-subscribe"
                >
                  Subscribe
                </button>
              </div>
            </div>
          </div>
          <div className="text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Vox Assistant. All rights reserved.</p>
          </div>
        </footer>
      </div>

      <ChatWidget />
    </div>
  );
}

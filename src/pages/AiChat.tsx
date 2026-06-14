import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import api from "@/services/api";
import { Bot, User, Send, Rocket, Sparkles, CheckCircle2 } from "lucide-react";

interface AiChatResponse {
  audienceSize: number;
  message: string;
  subject: string;
  channel: string;
  estimatedConversionRate: number;
}

interface Message {
  id: number;
  role: "user" | "ai";
  content: string;
  recommendation?: AiChatResponse;
  isError?: boolean;
}

const numberFormatter = new Intl.NumberFormat("en-US");

const formatNumber = (value: number) =>
  Number.isFinite(value) ? numberFormatter.format(value) : "-";

const formatPercent = (value: number) =>
  Number.isFinite(value) ? `${value.toFixed(1)}%` : "-";

export default function AiChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async () => {
    const query = inputValue.trim();

    if (!query || isLoading) {
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      content: query,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await api.post<AiChatResponse>("/ai/chat", { query });
      const aiMessage: Message = {
        id: Date.now() + 1,
        role: "ai",
        content: response.data.subject,
        recommendation: response.data,
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (requestError) {
      console.error("Failed to fetch AI chat response", requestError);

      const errorMessage: Message = {
        id: Date.now() + 1,
        role: "ai",
        content: "Unable to generate a response right now. Please try again later.",
        isError: true,
      };

      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  const launchCampaign = async (
  recommendation: AiChatResponse
) => {
  try {
    await api.post("/campaigns", {
      campaignName: recommendation.subject,
      channel: recommendation.channel,
      message: recommendation.message,
      status: "ACTIVE",
    });

    alert("Campaign launched successfully!");
  } catch (error) {
    console.error("Failed to launch campaign", error);
    alert("Failed to launch campaign");
  }
};

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col animate-in fade-in duration-500">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-muted-foreground mt-1">Generate campaigns instantly with AI.</p>
      </div>

      <Card className="flex-1 flex flex-col shadow-md overflow-hidden border-primary/20">
        <CardHeader className="bg-primary/5 border-b pb-4">
          <CardTitle className="flex items-center text-primary">
            <Sparkles className="w-5 h-5 mr-2" />
            Campaign Copilot
          </CardTitle>
        </CardHeader>

        <CardContent className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {messages.length === 0 ? (
            <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
              Ask for a campaign idea to get started.
            </div>
          ) : null}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex gap-3 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === "user" ? "bg-primary text-white" : "bg-primary/20 text-primary"}`}>
                  {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>

                <div className="space-y-2">
                  <div className={`p-3 rounded-2xl ${msg.role === "user" ? "bg-primary text-primary-foreground rounded-tr-sm" : msg.isError ? "bg-destructive/10 text-destructive rounded-tl-sm" : "bg-muted text-foreground rounded-tl-sm"}`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>

                  {msg.recommendation ? (
                    <Card className="bg-card shadow-sm border-primary/30 mt-2 animate-in slide-in-from-left-2 duration-500">
                      <CardContent className="p-4 space-y-4">
                        <div className="grid gap-3">
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <span className="text-sm font-semibold">Audience Size: </span>
                              <span className="text-sm text-muted-foreground">{formatNumber(msg.recommendation.audienceSize)} users</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <span className="text-sm font-semibold">Subject: </span>
                              <span className="text-sm text-muted-foreground">{msg.recommendation.subject}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <span className="text-sm font-semibold">Suggested Channel: </span>
                              <span className="text-sm text-muted-foreground">{msg.recommendation.channel}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div>
                              <span className="text-sm font-semibold">Estimated Conversion Rate: </span>
                              <span className="text-sm text-muted-foreground">{formatPercent(msg.recommendation.estimatedConversionRate)}</span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                            <div className="w-full">
                              <span className="text-sm font-semibold">Generated Message:</span>
                              <div className="mt-1 p-3 bg-muted rounded-md text-sm italic text-muted-foreground border-l-2 border-primary">
                                {msg.recommendation.message}
                              </div>
                            </div>
                          </div>
                        </div>
                        <Button
  className="w-full mt-2 group"
  onClick={() => launchCampaign(msg.recommendation!)}
>
  <Rocket className="w-4 h-4 mr-2 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
  Launch Campaign
</Button>
                      </CardContent>
                    </Card>
                  ) : null}
                </div>
              </div>
            </div>
          ))}

          {isLoading ? (
            <div className="flex justify-start">
              <div className="flex gap-3 max-w-[80%] flex-row">
                <div className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-primary/20 text-primary">
                  <Bot className="w-5 h-5" />
                </div>
                <div className="p-4 rounded-2xl bg-muted text-foreground rounded-tl-sm flex items-center gap-1">
                  <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "0ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                  <div className="w-2 h-2 rounded-full bg-primary/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          ) : null}
        </CardContent>

        <CardFooter className="p-4 border-t bg-card">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex w-full items-center space-x-2"
          >
            <Input
              type="text"
              placeholder="Type your goal here..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="flex-1"
              disabled={isLoading}
            />
            <Button type="submit" size="icon" disabled={!inputValue.trim() || isLoading}>
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </CardFooter>
      </Card>
    </div>
  );
}

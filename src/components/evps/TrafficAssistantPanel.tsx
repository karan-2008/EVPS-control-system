import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Bot, Send, Loader2 } from "lucide-react";

interface AssistantMessage {
  role: "user" | "assistant";
  content: string;
}

interface TrafficAssistantPanelProps {
  onAsk: (question: string) => Promise<string>;
}

/**
 * TrafficAssistantPanel
 *
 * Lightweight AI copilot for operators. It surfaces concise answers
 * about the current system state and recent emergency decisions.
 * The core EVPS logic is not controlled from here – this is
 * read-only decision support.
 */
export function TrafficAssistantPanel({ onAsk }: TrafficAssistantPanelProps) {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<"ready" | "thinking" | "error">("ready");

  const handleSend = async () => {
    const question = input.trim();
    if (!question || isSending) return;

    setIsSending(true);
    setStatus("thinking");
    setInput("");
    setMessages(prev => [...prev, { role: "user", content: question }]);

    try {
      const answer = await onAsk(question);
      setMessages(prev => [...prev, { role: "assistant", content: answer }]);
      setStatus("ready");
    } catch (error) {
      console.error("Assistant error:", error);
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content:
            "The assistant is temporarily unavailable. Core signal control remains unaffected.",
        },
      ]);
      setStatus("error");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card className="glass-card card-3d border-0">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-display font-semibold tracking-wide flex items-center gap-2 text-foreground">
          <span className="p-2 rounded-lg bg-primary/15">
            <Bot className="w-4 h-4 text-primary" />
          </span>
          Traffic Control Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground font-mono">
          <span>
            {status === "ready" && "Assistant ready"}
            {status === "thinking" && "Assistant thinking…"}
            {status === "error" && "Unable to fetch response"}
          </span>
        </div>

        <ScrollArea className="h-32 rounded-md border border-border/40 bg-secondary/20 px-3 py-2">
          <div className="space-y-2 text-xs font-body">
            {messages.length === 0 && (
              <p className="text-muted-foreground">
                Ask about current emergencies, why priority was activated, or
                when risk is highest today. Responses are advisory only.
              </p>
            )}
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`flex ${
                  m.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[80%] rounded-md px-2 py-1.5 ${
                    m.role === "user"
                      ? "bg-primary/20 text-primary-foreground text-right"
                      : "bg-secondary/40 text-foreground"
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>

        <div className="space-y-2">
          <Textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            rows={2}
            placeholder='e.g. "Why was emergency priority activated?"'
            className="text-xs"
          />
          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={handleSend}
              disabled={isSending || !input.trim()}
              className="gap-2"
            >
              {isSending ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Sending
                </>
              ) : (
                <>
                  <Send className="w-3 h-3" />
                  Ask
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}



"use client";

import { useState } from "react";
import { Sparkles, Send, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type FeatureMode =
  | "chat"
  | "study_plan"
  | "quiz_gen"
  | "flashcard_gen"
  | "coach"
  | "nl_schedule";

interface ChatMsg {
  id: string;
  role: "user" | "assistant";
  content: string;
}

const FEATURE_LABELS: Record<FeatureMode, string> = {
  chat: "General Assistant",
  study_plan: "AI Study Planner",
  quiz_gen: "Quiz Generator",
  flashcard_gen: "Flashcard Generator",
  coach: "Productivity Coach",
  nl_schedule: "NL Task & Calendar",
};

export default function AiWorkspacePage() {
  const [feature, setFeature] = useState<FeatureMode>("chat");
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    const userMsg: ChatMsg = { id: crypto.randomUUID(), role: "user", content: text };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          feature,
          messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
        }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error ?? `Request failed (${res.status})`);
        setLoading(false);
        return;
      }

      const reader = res.body?.getReader();
      if (!reader) {
        setLoading(false);
        return;
      }

      const assistantId = crypto.randomUUID();
      setMessages((prev) => [...prev, { id: assistantId, role: "assistant", content: "" }]);
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + chunk } : m
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Intelligence Hub</h1>
          <p className="text-sm text-muted-foreground">
            Cost-controlled streaming assistant, study planner, quiz generator, and coach.
          </p>
        </div>
        <Badge className="gap-1 w-fit">
          <Sparkles className="h-3 w-3" />
          {FEATURE_LABELS[feature]}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {(Object.keys(FEATURE_LABELS) as FeatureMode[]).map((mode) => (
          <Button
            key={mode}
            size="sm"
            variant={feature === mode ? "default" : "outline"}
            onClick={() => setFeature(mode)}
          >
            {FEATURE_LABELS[mode]}
          </Button>
        ))}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2.5 text-sm"
        >
          <ShieldAlert className="h-4 w-4 text-warning shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-base">{FEATURE_LABELS[feature]}</CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <div className="min-h-[300px] max-h-[460px] overflow-y-auto space-y-3">
            {messages.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">
                Ask a question, paste study notes to summarize, or request a weekly revision plan.
              </p>
            ) : (
              messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-xl px-3.5 py-2.5 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "ml-auto max-w-[85%] bg-primary text-primary-foreground"
                      : "mr-auto max-w-[85%] bg-surface-muted text-foreground"
                  }`}
                >
                  {m.content}
                </div>
              ))
            )}
          </div>

          <form onSubmit={sendMessage} className="flex gap-2 pt-2 border-t border-border">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`Ask ${FEATURE_LABELS[feature]}...`}
              aria-label="AI prompt"
              disabled={loading}
            />
            <Button type="submit" disabled={loading || !input.trim()} className="gap-1.5">
              <Send className="h-4 w-4" />
              {loading ? "Thinking..." : "Send"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

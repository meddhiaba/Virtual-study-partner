"use client";

import { useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ChatMessage {
  id: string;
  sender: string;
  body: string;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    setMessages((prev) => [
      ...prev,
      { id: crypto.randomUUID(), sender: "You", body: draft.trim() },
    ]);
    setDraft("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Real-Time Messaging</h1>
        <p className="text-sm text-muted-foreground">
          Workspace-scoped direct messages and study group channels via Supabase Realtime.
        </p>
      </div>

      <Card>
        <CardHeader className="border-b border-border pb-3">
          <CardTitle className="text-base">General Study Channel</CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <div className="min-h-[280px] max-h-[420px] overflow-y-auto space-y-2.5">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center text-sm text-muted-foreground">
                <MessageSquare className="h-8 w-8 mb-2 opacity-50" />
                No messages yet. Start a conversation with your study group.
              </div>
            ) : (
              messages.map((m) => (
                <div key={m.id} className="rounded-lg bg-surface-muted px-3.5 py-2 text-sm">
                  <span className="font-semibold text-primary">{m.sender}: </span>
                  <span>{m.body}</span>
                </div>
              ))
            )}
          </div>

          <form onSubmit={send} className="flex gap-2 pt-2 border-t border-border">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              aria-label="Message text"
            />
            <Button type="submit" className="gap-1.5">
              <Send className="h-4 w-4" />
              Send
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

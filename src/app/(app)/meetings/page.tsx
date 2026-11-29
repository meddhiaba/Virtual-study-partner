"use client";

import { useState } from "react";
import { Video, Plus, ShieldAlert, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import { MeetingAssistantPanel } from "@/features/meetings/meeting-assistant-panel";

interface MeetingRoom {
  id: string;
  title: string;
  roomName: string;
}

export default function MeetingsPage() {
  const [rooms, setRooms] = usePersistentState<MeetingRoom[]>("vsp2:meetings", []);
  const [title, setTitle] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const createMeeting = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const slug = title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .slice(0, 32);
    setRooms((prev) => [
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        roomName: `vsp-${slug}-${crypto.randomUUID().slice(0, 6)}`,
      },
      ...prev,
    ]);
    setTitle("");
    toast.success("Meeting room created");
  };

  const deleteMeeting = (id: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== id));
    toast.success("Meeting room removed");
  };

  const joinRoom = async (roomName: string) => {
    setStatusMsg(null);
    const res = await fetch("/api/livekit/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ roomName }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      error?: string;
      livekitUrl?: string;
    };
    if (!res.ok) {
      setStatusMsg(data.error ?? "Unable to join meeting.");
      return;
    }
    setStatusMsg(`Authorized for LiveKit room ${roomName} (${data.livekitUrl}).`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Video Meetings (LiveKit)</h1>
        <p className="text-sm text-muted-foreground">
          Authorized audio, video, and screen-sharing rooms with server-signed tokens.
        </p>
      </div>

      <form onSubmit={createMeeting} className="flex gap-2 max-w-lg">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Meeting title (e.g. Calculus Review Session)"
          aria-label="Meeting title"
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          New Room
        </Button>
      </form>

      {statusMsg && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2.5 text-sm"
        >
          <ShieldAlert className="h-4 w-4 text-warning shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {rooms.length === 0 ? (
          <Card className="sm:col-span-2">
            <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <Video className="h-8 w-8 mb-2 opacity-50" />
              No active meeting rooms. Create a room above.
            </CardContent>
          </Card>
        ) : (
          rooms.map((r) => (
            <Card key={r.id}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-base">{r.title}</CardTitle>
                <div className="flex items-center gap-1.5">
                  <Badge variant="secondary" className="font-mono text-[10px]">
                    {r.roomName}
                  </Badge>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => deleteMeeting(r.id)}
                    aria-label={`Delete ${r.title}`}
                  >
                    <Trash2 className="h-4 w-4 text-error" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Button size="sm" onClick={() => joinRoom(r.roomName)}>
                  Join Meeting
                </Button>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <MeetingAssistantPanel />
    </div>
  );
}

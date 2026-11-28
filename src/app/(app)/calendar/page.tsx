"use client";

import { useMemo, useState } from "react";
import { Calendar as CalendarIcon, Plus, AlertTriangle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { detectScheduleConflicts, type EventInterval } from "@/lib/productivity/calculations";
import { usePersistentState } from "@/hooks/use-local-crud";

export default function CalendarPage() {
  const [events, setEvents] = usePersistentState<EventInterval[]>("vsp2:calendar", []);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-11-28");
  const [startTime, setStartTime] = useState("09:00");
  const [endTime, setEndTime] = useState("10:00");

  const candidate = useMemo(
    () => ({
      starts_at: `${date}T${startTime}:00`,
      ends_at: `${date}T${endTime}:00`,
    }),
    [date, startTime, endTime]
  );

  const conflicts = useMemo(
    () => detectScheduleConflicts(events, candidate),
    [events, candidate]
  );

  const handleAddEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setEvents((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        title: title.trim(),
        starts_at: candidate.starts_at,
        ends_at: candidate.ends_at,
      },
    ]);
    setTitle("");
    toast.success("Event scheduled");
  };

  const deleteEvent = (id?: string) => {
    if (!id) return;
    setEvents((prev) => prev.filter((e) => e.id !== id));
    toast.success("Event removed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Calendar &amp; Smart Planner</h1>
        <p className="text-sm text-muted-foreground">
          Schedule study blocks and meetings with automatic conflict detection.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Schedule Event</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddEvent} className="grid gap-3 sm:grid-cols-5">
            <Input
              className="sm:col-span-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Study block or meeting title"
              aria-label="Event title"
            />
            <Input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Event date"
            />
            <div className="flex items-center gap-1.5">
              <Input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                aria-label="Start time"
              />
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                aria-label="End time"
              />
            </div>
            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Event
            </Button>
          </form>

          {conflicts.length > 0 && (
            <div
              role="alert"
              className="mt-3 flex items-center gap-2 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-xs text-foreground"
            >
              <AlertTriangle className="h-4 w-4 text-warning shrink-0" />
              <span>
                Schedule conflict detected with{" "}
                <strong>{conflicts.map((c) => c.title).join(", ")}</strong>.
              </span>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Upcoming Schedule</CardTitle>
          <Badge variant="secondary">{events.length} events</Badge>
        </CardHeader>
        <CardContent>
          {events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center text-sm text-muted-foreground">
              <CalendarIcon className="h-8 w-8 mb-2 opacity-50" />
              No events scheduled yet. Add a time block above.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {events.map((ev) => (
                <li key={ev.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium">{ev.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {ev.starts_at.replace("T", " ").slice(0, 16)} &ndash;{" "}
                      {ev.ends_at.slice(11, 16)}
                    </span>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteEvent(ev.id)}
                      aria-label={`Delete ${ev.title}`}
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

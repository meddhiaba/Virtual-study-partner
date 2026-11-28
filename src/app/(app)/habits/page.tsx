"use client";

import { useState, useSyncExternalStore } from "react";
import { Flame, Plus, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calculateHabitStreak } from "@/lib/productivity/calculations";
import { cn } from "@/lib/utils";
import { usePersistentState } from "@/hooks/use-local-crud";

interface HabitItem {
  id: string;
  title: string;
  logs: string[];
}

const emptySubscribe = () => () => {};
const getTodaySnapshot = () => new Date().toISOString().slice(0, 10);
const getServerSnapshot = () => "";

export default function HabitsPage() {
  const [habits, setHabits] = usePersistentState<HabitItem[]>("vsp2:habits", []);
  const [title, setTitle] = useState("");
  const today = useSyncExternalStore(
    emptySubscribe,
    getTodaySnapshot,
    getServerSnapshot
  );

  const addHabit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setHabits((prev) => [
      { id: crypto.randomUUID(), title: title.trim(), logs: [] },
      ...prev,
    ]);
    setTitle("");
    toast.success("Habit created");
  };

  const toggleToday = (id: string) => {
    if (!today) return;
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h;
        const hasToday = h.logs.includes(today);
        return {
          ...h,
          logs: hasToday ? h.logs.filter((d) => d !== today) : [...h.logs, today],
        };
      })
    );
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => prev.filter((h) => h.id !== id));
    toast.success("Habit deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Habit Tracker</h1>
        <p className="text-sm text-muted-foreground">
          Build daily consistency with streak tracking and completion logs.
        </p>
      </div>

      <form onSubmit={addHabit} className="flex gap-2 max-w-lg">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New habit (e.g. Review 20 flashcards daily)"
          aria-label="Habit title"
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Add Habit
        </Button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {habits.length === 0 ? (
          <Card className="sm:col-span-2 lg:col-span-3">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">
              No habits tracked yet. Add your first daily habit above.
            </CardContent>
          </Card>
        ) : (
          habits.map((h) => {
            const doneToday = Boolean(today && h.logs.includes(today));
            const streak = today ? calculateHabitStreak(h.logs, today) : 0;
            return (
              <Card key={h.id}>
                <CardContent className="flex items-center justify-between p-4">
                  <div className="space-y-1">
                    <div className="font-medium text-sm">{h.title}</div>
                    <Badge variant="warning" className="gap-1">
                      <Flame className="h-3 w-3" />
                      {streak} day streak
                    </Badge>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="icon"
                      variant={doneToday ? "default" : "outline"}
                      onClick={() => toggleToday(h.id)}
                      aria-label={`Mark ${h.title} for today`}
                      className={cn(doneToday && "bg-success hover:bg-success/90")}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteHabit(h.id)}
                      aria-label={`Delete ${h.title}`}
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckSquare,
  Calendar,
  Flame,
  Target,
  Sparkles,
  Plus,
  CheckCircle2,
  Circle,
  ArrowUpRight,
  Timer,
  BookOpen,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import { calculateGoalProgress, calculateHabitStreak } from "@/lib/productivity/calculations";
import { cn } from "@/lib/utils";

interface TaskLike {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  due_at: string | null;
}
interface EventLike {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string;
}
interface HabitLike {
  id: string;
  title: string;
  logs: string[];
}
interface GoalLike {
  id: string;
  title: string;
  category: string;
  milestones: Array<{ completed: boolean }>;
}

export function LiveDashboardWidgets() {
  const router = useRouter();
  const [tasks, setTasks] = usePersistentState<TaskLike[]>("vsp2:tasks", []);
  const [events] = usePersistentState<EventLike[]>("vsp2:calendar", []);
  const [habits] = usePersistentState<HabitLike[]>("vsp2:habits", []);
  const [goals, setGoals] = usePersistentState<GoalLike[]>("vsp2:goals", []);
  const [notes, setNotes] = usePersistentState<unknown[]>("vsp2:notes", []);
  const [cards, setCards] = usePersistentState<unknown[]>("vsp2:flashcards", []);
  const [docs] = usePersistentState<unknown[]>("vsp2:documents", []);
  const [quickTask, setQuickTask] = useState("");
  const [aiPrompt, setAiPrompt] = useState("");

  const isWorkspaceEmpty =
    tasks.length === 0 && goals.length === 0 && habits.length === 0;

  const loadSampleWorkspace = () => {
    setTasks([
      {
        id: crypto.randomUUID(),
        title: "Implement Raft leader election state machine",
        status: "in_progress",
        priority: "high",
        due_at: null,
      },
      {
        id: crypto.randomUUID(),
        title: "Review Chapter 4: Vector Clocks & Lamport Timestamps",
        status: "todo",
        priority: "medium",
        due_at: null,
      },
      {
        id: crypto.randomUUID(),
        title: "Complete 15 FSRS spaced-repetition cards",
        status: "done",
        priority: "low",
        due_at: null,
      },
    ]);
    setGoals([
      {
        id: crypto.randomUUID(),
        title: "Master Distributed Systems Midterm",
        category: "academic",
        milestones: [
          { completed: true },
          { completed: true },
          { completed: false },
          { completed: false },
        ],
      },
    ]);
    setNotes([
      {
        id: crypto.randomUUID(),
        title: "Raft Consensus Summary",
        folder: "Distributed Systems",
        tags: ["consensus"],
        content: "# Raft\n- Leader Election\n- Log Replication\n- Safety",
      },
    ]);
    setCards([
      {
        id: crypto.randomUUID(),
        front: "What is a Raft term?",
        back: "A logical clock monotonically increasing across elections.",
        fsrs: {
          due: new Date(),
          stability: 0,
          difficulty: 0,
          scheduled_days: 0,
          reps: 0,
          lapses: 0,
          state: 0,
        },
      },
    ]);
    toast.success("Sample study workspace loaded");
  };

  const openTasks = tasks.filter((t) => t.status !== "done");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const topStreak = habits.reduce(
    (max, h) => Math.max(max, calculateHabitStreak(h.logs)),
    0
  );

  const addQuickTask = (e: React.FormEvent) => {
    e.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    setTasks((prev) => [
      {
        id: crypto.randomUUID(),
        title,
        status: "todo",
        priority: "medium",
        due_at: null,
      },
      ...prev,
    ]);
    setQuickTask("");
    toast.success("Task added");
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, status: t.status === "done" ? "todo" : "done" } : t
      )
    );
  };

  const askAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    router.push(`/ai`);
  };

  return (
    <div className="space-y-6">
      {isWorkspaceEmpty && (
        <div className="elevated-card flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            Your workspace is fresh. Want to explore with realistic sample study data?
          </span>
          <Button size="sm" variant="outline" onClick={loadSampleWorkspace}>
            Load Sample Workspace
          </Button>
        </div>
      )}

      {/* Compact Momentum Strip (No giant boxy 0 cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Link
          href="/tasks"
          className="card-interactive elevated-card flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground">Open Tasks</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">
              {openTasks.length}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                / {doneTasks.length} done
              </span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CheckSquare className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/habits"
          className="card-interactive elevated-card flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground">Best Streak</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">
              {topStreak}d
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                ({habits.length} habits)
              </span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-warning/10 text-warning">
            <Flame className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/flashcards"
          className="card-interactive elevated-card flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground">Knowledge Vault</p>
            <p className="mt-0.5 text-xl font-semibold tabular-nums">
              {notes.length + cards.length + docs.length}
              <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                items
              </span>
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-success/10 text-success">
            <BookOpen className="h-4 w-4" />
          </span>
        </Link>

        <Link
          href="/focus"
          className="card-interactive elevated-card flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3"
        >
          <div>
            <p className="text-xs font-medium text-muted-foreground">Deep Work</p>
            <p className="mt-0.5 text-sm font-semibold text-primary flex items-center gap-1">
              Start Pomodoro
              <ArrowUpRight className="h-3.5 w-3.5" />
            </p>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Timer className="h-4 w-4" />
          </span>
        </Link>
      </div>

      {/* Asymmetric 12-Column Workspace */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left 7 Cols: Execution Queue + Schedule */}
        <div className="lg:col-span-7 space-y-5">
          <section className="elevated-card rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">Today&apos;s Priorities</h2>
              </div>
              <Link
                href="/tasks"
                className="text-xs font-medium text-primary hover:underline"
              >
                Kanban Board &rarr;
              </Link>
            </div>

            <div className="p-4 space-y-3">
              <form onSubmit={addQuickTask} className="flex gap-2">
                <Input
                  value={quickTask}
                  onChange={(e) => setQuickTask(e.target.value)}
                  placeholder="Quick add a priority task..."
                  aria-label="Quick add task"
                  className="h-9"
                />
                <Button type="submit" size="sm" className="gap-1 shrink-0">
                  <Plus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </form>

              {tasks.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted-foreground">
                  Nothing in your queue yet. Add a task above to start your day.
                </p>
              ) : (
                <ul className="divide-y divide-border">
                  {tasks.slice(0, 6).map((t) => (
                    <li
                      key={t.id}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => toggleTask(t.id)}
                        className="flex items-center gap-2.5 text-left min-w-0 cursor-pointer"
                      >
                        {t.status === "done" ? (
                          <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <span
                          className={cn(
                            "text-sm truncate",
                            t.status === "done" && "line-through text-muted-foreground"
                          )}
                        >
                          {t.title}
                        </span>
                      </button>
                      <Badge variant="secondary" className="shrink-0">
                        {t.priority}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section className="elevated-card rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold">Upcoming Schedule</h2>
              </div>
              <Link
                href="/calendar"
                className="text-xs font-medium text-primary hover:underline"
              >
                Open Planner &rarr;
              </Link>
            </div>
            <div className="p-4">
              {events.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No time blocks scheduled today.
                </p>
              ) : (
                <ul className="space-y-2">
                  {events.slice(0, 4).map((ev) => (
                    <li
                      key={ev.id}
                      className="flex items-center justify-between rounded-lg bg-surface-muted/60 px-3 py-2 text-sm"
                    >
                      <span className="font-medium truncate">{ev.title}</span>
                      <span className="font-mono text-xs text-muted-foreground tabular-nums shrink-0">
                        {ev.starts_at.slice(11, 16)} &ndash; {ev.ends_at.slice(11, 16)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        {/* Right 5 Cols: Goals & AI Coach */}
        <div className="lg:col-span-5 space-y-5">
          <section className="elevated-card rounded-xl border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-success" />
                <h2 className="text-sm font-semibold">Active Goals</h2>
              </div>
              <Link
                href="/goals"
                className="text-xs font-medium text-primary hover:underline"
              >
                Manage &rarr;
              </Link>
            </div>
            <div className="p-4 space-y-3">
              {goals.length === 0 ? (
                <p className="py-4 text-center text-xs text-muted-foreground">
                  No active goals yet. Set a milestone in Goals.
                </p>
              ) : (
                goals.slice(0, 4).map((g) => {
                  const pct = calculateGoalProgress(g.milestones);
                  return (
                    <div key={g.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium truncate">{g.title}</span>
                        <span className="font-mono text-muted-foreground tabular-nums">
                          {pct}%
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-primary transition-[width] duration-200"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section className="elevated-card rounded-xl border border-primary/25 bg-surface p-5 space-y-3">
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Sparkles className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">AI Study Coach</h2>
                <p className="text-xs text-muted-foreground">
                  Plan revision, generate quizzes, or summarize notes.
                </p>
              </div>
            </div>

            <form onSubmit={askAi} className="flex gap-2">
              <Input
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="Ask VSP AI anything..."
                className="h-9 text-xs"
              />
              <Button type="submit" size="sm" className="shrink-0">
                Ask AI
              </Button>
            </form>
          </section>
        </div>
      </div>
    </div>
  );
}

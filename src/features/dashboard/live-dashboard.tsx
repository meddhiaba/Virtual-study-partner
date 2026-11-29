"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  Flame,
  Layers,
  Plus,
  Sparkles,
  Target,
  Timer,
} from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  VspCompanionAvatar,
  VspStickerBadge,
} from "@/components/shared/vsp-visual-world";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  calculateGoalProgress,
  calculateHabitStreak,
} from "@/lib/productivity/calculations";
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
  const [tasks, setTasks] = usePersistentState<TaskLike[]>("vsp2:tasks", []);
  const [events] = usePersistentState<EventLike[]>("vsp2:calendar", []);
  const [habits] = usePersistentState<HabitLike[]>("vsp2:habits", []);
  const [goals] = usePersistentState<GoalLike[]>("vsp2:goals", []);
  const [notes] = usePersistentState<unknown[]>("vsp2:notes", []);
  const [cards] = usePersistentState<unknown[]>("vsp2:flashcards", []);
  const [docs] = usePersistentState<unknown[]>("vsp2:documents", []);
  const [quickTask, setQuickTask] = useState("");
  const [taskFilter, setTaskFilter] = useState<"all" | "open" | "done">("all");
  const openTasks = tasks.filter((task) => task.status !== "done");
  const doneTasks = tasks.filter((task) => task.status === "done");
  const visibleTasks =
    taskFilter === "all"
      ? tasks
      : taskFilter === "open"
        ? openTasks
        : doneTasks;
  const completion = tasks.length
    ? Math.round((doneTasks.length / tasks.length) * 100)
    : 0;
  const topStreak = habits.reduce(
    (max, habit) => Math.max(max, calculateHabitStreak(habit.logs)),
    0,
  );
  const sortedEvents = [...events].sort((a, b) =>
    a.starts_at.localeCompare(b.starts_at),
  );

  function addQuickTask(event: React.FormEvent) {
    event.preventDefault();
    const title = quickTask.trim();
    if (!title) return;
    setTasks((previous) => [
      {
        id: crypto.randomUUID(),
        title,
        status: "todo",
        priority: "medium",
        due_at: null,
      },
      ...previous,
    ]);
    setQuickTask("");
    setTaskFilter("all");
    toast.success("Task added. One step closer.");
  }

  const stats = [
    {
      label: "Open tasks",
      value: openTasks.length,
      detail: `${doneTasks.length} completed`,
      href: "/tasks",
      icon: CheckSquare,
      color: "bg-primary/10 text-primary",
    },
    {
      label: "Best habit streak",
      value: `${topStreak} days`,
      detail: `${habits.length} habits to build on`,
      href: "/habits",
      icon: Flame,
      color: "bg-warning/10 text-warning",
    },
    {
      label: "Your knowledge",
      value: notes.length + cards.length + docs.length,
      detail: "Notes, cards & documents",
      href: "/notes",
      icon: BookOpen,
      color: "bg-success/10 text-success",
    },
    {
      label: "Goals in motion",
      value: goals.filter(
        (goal) => calculateGoalProgress(goal.milestones) < 100,
      ).length,
      detail: `${goals.length} goals in your workspace`,
      href: "/goals",
      icon: Target,
      color: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
    },
  ];

  return (
    <div className="space-y-7">
      <section className="dashboard-welcome vsp-glow-edge relative overflow-hidden rounded-3xl border border-primary/20 p-6 sm:p-8">
        <div className="relative z-10 max-w-xl">
          <div className="flex flex-wrap items-center gap-3">
            <VspCompanionAvatar mood="idle" size={48} />
            <VspStickerBadge tone="lime">Your next move</VspStickerBadge>
          </div>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
            What are we learning today?
          </h2>
          <p className="mt-2 max-w-md text-muted-foreground">
            Capture notes, spin up a study deck in Learning Studio, or jump into
            a quiet focus room. Back to focus whenever you&apos;re ready.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <Link
              href="/focus"
              className={buttonVariants({
                className: "vsp-gradient-violet-coral border-0 shadow-sm",
              })}
            >
              <Timer className="h-4 w-4" />
              Let’s focus
            </Link>
            <Link
              href="/studio"
              className={buttonVariants({ variant: "outline" })}
            >
              <Sparkles className="h-4 w-4" />
              Learning Studio
            </Link>
            <Link
              href="/campus"
              className={buttonVariants({ variant: "outline" })}
            >
              Study Campus
            </Link>
          </div>
        </div>
        <div aria-hidden="true" className="focus-orbit vsp-decorative hidden xl:flex">
          <div className="focus-orbit-inner">
            <BookOpen className="h-10 w-10" />
            <span className="mt-3 text-sm font-semibold">You made progress</span>
          </div>
          <span className="orbit-spark">
            <Sparkles className="h-6 w-6" />
          </span>
        </div>
      </section>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4 sm:gap-4">
        {stats.map(({ label, value, detail, href, icon: Icon, color }) => (
          <Link
            key={label}
            href={href}
            className="card-interactive elevated-card rounded-2xl border border-border bg-surface p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-muted-foreground">
                {label}
              </span>
              <span
                className={cn(
                  "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                  color,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-4 text-3xl font-semibold tracking-tight tabular-nums">
              {value}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{detail}</p>
          </Link>
        ))}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-6">
          <section className="elevated-card overflow-hidden rounded-2xl border border-border bg-surface">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-5 sm:px-6">
              <div>
                <h2 className="text-lg font-semibold">Your priorities</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  A clear head starts with a clear list.
                </p>
              </div>
              <Link
                href="/tasks"
                className="text-sm font-medium text-primary hover:underline"
              >
                View board
              </Link>
            </div>
            <div className="flex gap-1 border-b border-border px-5 pt-4 sm:px-6">
              {(["all", "open", "done"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setTaskFilter(filter)}
                  aria-pressed={taskFilter === filter}
                  className={cn(
                    "border-b-2 px-3 pb-3 pt-1 text-sm font-medium capitalize",
                    taskFilter === filter
                      ? "border-primary text-primary"
                      : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {filter === "all" ? "All tasks" : filter === "open" ? "Open" : "Done"}
                </button>
              ))}
            </div>
            <div className="p-5 sm:p-6">
              <form onSubmit={addQuickTask} className="flex gap-2">
                <Input
                  value={quickTask}
                  maxLength={300}
                  onChange={(event) => setQuickTask(event.target.value)}
                  placeholder="What’s your next small step?"
                  aria-label="Quick add task"
                />
                <Button type="submit" disabled={!quickTask.trim()}>
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Add task</span>
                  <span className="sr-only sm:hidden">Add task</span>
                </Button>
              </form>
              {visibleTasks.length === 0 ? (
                <div className="py-10 text-center">
                  <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/7 text-primary">
                    <CheckSquare className="h-6 w-6" />
                  </span>
                  <p className="font-medium">
                    {taskFilter === "done"
                      ? "Your progress will show up here."
                      : taskFilter === "open" && tasks.length
                        ? "All caught up. Nicely done."
                        : "A fresh page for your day."}
                  </p>
                  <p className="mx-auto mt-1 max-w-xs text-sm text-muted-foreground">
                    {taskFilter === "done"
                      ? "Complete a task to celebrate your first step."
                      : "Add a task above. Something small is a great start."}
                  </p>
                </div>
              ) : (
                <ul className="mt-3 divide-y divide-border">
                  {visibleTasks.slice(0, 6).map((task) => (
                    <li key={task.id} className="flex items-center gap-3 py-4">
                      <button
                        type="button"
                        aria-label={`${task.status === "done" ? "Reopen" : "Complete"} ${task.title}`}
                        aria-pressed={task.status === "done"}
                        onClick={() =>
                          setTasks((previous) =>
                            previous.map((item) =>
                              item.id === task.id
                                ? {
                                    ...item,
                                    status:
                                      item.status === "done" ? "todo" : "done",
                                  }
                                : item,
                            ),
                          )
                        }
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition-colors",
                          task.status === "done"
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-muted-foreground/40 hover:border-primary",
                        )}
                      >
                        {task.status === "done" && (
                          <Check className="h-4 w-4" />
                        )}
                      </button>
                      <span
                        className={cn(
                          "min-w-0 flex-1 break-words text-sm",
                          task.status === "done" &&
                            "text-muted-foreground line-through",
                        )}
                      >
                        {task.title}
                      </span>
                      <span
                        className={cn(
                          "rounded-md px-2 py-1 text-xs capitalize",
                          task.priority === "high" || task.priority === "urgent"
                            ? "bg-warning/10 text-warning"
                            : "bg-surface-muted text-muted-foreground",
                        )}
                      >
                        {task.priority}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex items-center gap-3 border-t border-border pt-4">
                <span className="shrink-0 text-xs text-muted-foreground">
                  {doneTasks.length} of {tasks.length} complete
                </span>
                <div
                  role="progressbar"
                  aria-label="Task completion"
                  aria-valuenow={completion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted"
                >
                  <div
                    className="h-full rounded-full bg-primary transition-[width]"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
            </div>
          </section>
          <section className="elevated-card rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold">Your schedule</h2>
              <Link
                href="/calendar"
                className="text-sm font-medium text-primary hover:underline"
              >
                Open calendar
              </Link>
            </div>
            {sortedEvents.length === 0 ? (
              <div className="mt-5 flex items-center gap-4 rounded-xl border border-dashed border-border p-5">
                <CalendarDays className="h-8 w-8 shrink-0 text-muted-foreground/60" />
                <div>
                  <p className="text-sm font-medium">
                    Make a little time for yourself.
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your study sessions and deadlines will appear here.
                  </p>
                  <Link
                    href="/calendar"
                    className="mt-2 inline-block text-sm font-medium text-primary"
                  >
                    Plan a study session
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="mt-5 space-y-3">
                {sortedEvents.slice(0, 4).map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-l-2 border-primary bg-primary/5 p-4"
                  >
                    <span className="min-w-0 break-words text-sm font-medium">
                      {event.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {event.starts_at.slice(0, 10)} ·{" "}
                      {event.starts_at.slice(11, 16)}–
                      {event.ends_at.slice(11, 16)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
        <div className="min-w-0 space-y-6">
          <section className="relative overflow-hidden rounded-2xl bg-[#28243F] p-6 text-white">
            <div className="flex items-center gap-2 text-sm text-[#D8D0F1]">
              <Timer className="h-4 w-4" /> YOUR FOCUS CORNER
            </div>
            <h2 className="mt-5 text-2xl font-semibold">
              Less noise.
              <br />
              More deep work.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#CCC5DF]">
              Give your next task your full attention. Start a session and
              settle into your rhythm.
            </p>
            <Link
              href="/focus"
              className={buttonVariants({
                className:
                  "mt-6 w-full bg-[#D8F3B0] text-[#26351C] hover:bg-[#C9E99B]",
              })}
            >
              <Timer className="h-4 w-4" />
              Start a focus session
            </Link>
          </section>
          <section className="elevated-card rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">The bigger picture</h2>
              <Target className="h-5 w-5 text-primary" />
            </div>
            {goals.length === 0 ? (
              <>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  What are you working toward? Give your ambition a name, then
                  take it one milestone at a time.
                </p>
                <Link
                  href="/goals"
                  className={buttonVariants({
                    variant: "outline",
                    className: "mt-5 w-full",
                  })}
                >
                  <Plus className="h-4 w-4" />
                  Set your first goal
                </Link>
              </>
            ) : (
              <div className="mt-5 space-y-5">
                {goals.slice(0, 3).map((goal) => {
                  const percent = calculateGoalProgress(goal.milestones);
                  return (
                    <div key={goal.id}>
                      <div className="mb-2 flex items-start justify-between gap-3 text-sm">
                        <Link
                          href="/goals"
                          className="font-medium hover:text-primary"
                        >
                          {goal.title}
                        </Link>
                        <span className="text-primary">{percent}%</span>
                      </div>
                      <div
                        role="progressbar"
                        aria-label={goal.title}
                        aria-valuenow={percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        className="h-2 overflow-hidden rounded-full bg-surface-muted"
                      >
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
          <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
            <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-surface text-primary">
              <Sparkles className="h-5 w-5" />
            </span>
            <h2 className="text-lg font-semibold">
              A little help, a little clarity.
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Stuck on a concept or planning your next revision? Work it through
              with your AI study coach.
            </p>
            <Link
              href="/ai"
              className={buttonVariants({
                variant: "outline",
                className: "mt-5 w-full",
              })}
            >
              Open AI study coach
            </Link>
          </section>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-border pt-6 text-sm text-muted-foreground">
        <span>Keep your learning moving</span>
        <Link
          href="/notes"
          className="flex items-center gap-2 hover:text-primary"
        >
          <BookOpen className="h-4 w-4" />
          Your notes
        </Link>
        <Link
          href="/flashcards"
          className="flex items-center gap-2 hover:text-primary"
        >
          <Layers className="h-4 w-4" />
          Review flashcards
        </Link>
      </div>
    </div>
  );
}

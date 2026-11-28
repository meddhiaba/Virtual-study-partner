"use client";

import Link from "next/link";
import { CheckSquare, Calendar, Flame, Target, FileText, Layers, FolderOpen, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import { calculateGoalProgress, calculateHabitStreak } from "@/lib/productivity/calculations";

interface TaskLike { id: string; title: string; status: string }
interface EventLike { id: string; title: string; starts_at: string }
interface HabitLike { id: string; title: string; logs: string[] }
interface GoalLike { id: string; title: string; milestones: Array<{ completed: boolean }> }

export function LiveDashboardWidgets() {
  const [tasks] = usePersistentState<TaskLike[]>("vsp2:tasks", []);
  const [events] = usePersistentState<EventLike[]>("vsp2:calendar", []);
  const [habits] = usePersistentState<HabitLike[]>("vsp2:habits", []);
  const [goals] = usePersistentState<GoalLike[]>("vsp2:goals", []);
  const [notes] = usePersistentState<unknown[]>("vsp2:notes", []);
  const [cards] = usePersistentState<unknown[]>("vsp2:flashcards", []);
  const [docs] = usePersistentState<unknown[]>("vsp2:documents", []);

  const openTasks = tasks.filter((t) => t.status !== "done");
  const doneTasks = tasks.filter((t) => t.status === "done");
  const topStreak = habits.reduce((max, h) => Math.max(max, calculateHabitStreak(h.logs)), 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Today&apos;s Priorities</CardTitle>
          <CheckSquare className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-2xl font-bold font-mono">{openTasks.length}</span>
            <span className="text-xs text-muted-foreground">open ({doneTasks.length} done)</span>
          </div>
          {openTasks.length > 0 ? (
            <ul className="space-y-1 text-xs text-muted-foreground">
              {openTasks.slice(0, 3).map((t) => (
                <li key={t.id} className="truncate">&bull; {t.title}</li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-muted-foreground">No open tasks. Create one to start.</p>
          )}
          <Link href="/tasks" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            Open Tasks &rarr;
          </Link>
        </CardContent>
      </Card>

      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
          <Calendar className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-2xl font-bold font-mono">{events.length}</span>
            <span className="text-xs text-muted-foreground">scheduled</span>
          </div>
          {events.length > 0 ? (
            <p className="text-xs text-muted-foreground truncate">Next: {events[0]?.title}</p>
          ) : (
            <p className="text-xs text-muted-foreground">Calendar is clear.</p>
          )}
          <Link href="/calendar" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            Open Calendar &rarr;
          </Link>
        </CardContent>
      </Card>

      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Habit Streaks</CardTitle>
          <Flame className="h-4 w-4 text-warning" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-2xl font-bold font-mono">{topStreak}</span>
            <span className="text-xs text-muted-foreground">best day streak ({habits.length} habits)</span>
          </div>
          <Link href="/habits" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            Manage Habits &rarr;
          </Link>
        </CardContent>
      </Card>

      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
          <Target className="h-4 w-4 text-success" />
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2 mb-1.5">
            <span className="text-2xl font-bold font-mono">{goals.length}</span>
            <span className="text-xs text-muted-foreground">goals tracked</span>
          </div>
          {goals[0] && (
            <p className="text-xs text-muted-foreground truncate">
              {goals[0].title} ({calculateGoalProgress(goals[0].milestones)}%)
            </p>
          )}
          <Link href="/goals" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            View Goals &rarr;
          </Link>
        </CardContent>
      </Card>

      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Knowledge Vault</CardTitle>
          <Layers className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1">
              <FileText className="h-3 w-3" /> {notes.length} notes
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Layers className="h-3 w-3" /> {cards.length} cards
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <FolderOpen className="h-3 w-3" /> {docs.length} docs
            </Badge>
          </div>
          <Link href="/flashcards" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            Study Flashcards &rarr;
          </Link>
        </CardContent>
      </Card>

      <Card className="card-interactive">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">AI Study Coach</CardTitle>
          <Sparkles className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <CardDescription>
            Generate revision plans, flashcards, or summarize uploaded documents.
          </CardDescription>
          <Link href="/ai" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
            Open AI Assistant &rarr;
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

import Link from "next/link";
import { CheckSquare, Calendar, Timer, Flame, Target, Sparkles } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export default async function DashboardPage() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;
  const greetingName = profile?.full_name || "Learner";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Welcome back, {greetingName}
          </h1>
          <p className="text-sm text-muted-foreground">
            Your customizable productivity and learning command center.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/tasks?new=1">
            <Button size="sm">New Task</Button>
          </Link>
          <Link href="/focus">
            <Button variant="outline" size="sm">
              Start Focus
            </Button>
          </Link>
        </div>
      </div>

      {/* Empty-state / Real-data placeholder widgets ready for Phase 3 DB wiring */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Today&apos;s Priorities</CardTitle>
            <CheckSquare className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No tasks scheduled yet. Create your first task to track priorities.
            </p>
            <Link href="/tasks" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Open Tasks &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Events</CardTitle>
            <Calendar className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your calendar is clear. Schedule study blocks or sync Google Calendar.
            </p>
            <Link href="/calendar" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Open Calendar &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Focus Sessions</CardTitle>
            <Timer className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Start a Pomodoro session linked to a course, project, or task.
            </p>
            <Link href="/focus" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Launch Timer &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Habit Streaks</CardTitle>
            <Flame className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Track daily learning and wellness habits with visual heatmaps.
            </p>
            <Link href="/habits" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              Manage Habits &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Goals</CardTitle>
            <Target className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Define measurable milestones and link tasks to track real progress.
            </p>
            <Link href="/goals" className="mt-3 inline-block text-xs font-medium text-primary hover:underline">
              View Goals &rarr;
            </Link>
          </CardContent>
        </Card>

        <Card>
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
    </div>
  );
}

import { BarChart3, Award, Flame, CheckSquare, Timer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { calculateLevelFromXp } from "@/lib/gamification/xp";

export default async function AnalyticsPage() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;
  const xp = profile?.xp_total ?? 0;
  const level = calculateLevelFromXp(xp);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Productivity &amp; Learning Analytics
          </h1>
          <p className="text-sm text-muted-foreground">
            Metrics derived from authenticated workspace activity and server-verified XP.
          </p>
        </div>
        <Badge className="gap-1.5 w-fit">
          <Award className="h-3.5 w-3.5" />
          Level {level} &bull; {xp} XP
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Focus Time</CardTitle>
            <Timer className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">0m</div>
            <p className="text-xs text-muted-foreground mt-1">Completed Pomodoro sessions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Tasks Completed</CardTitle>
            <CheckSquare className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">0</div>
            <p className="text-xs text-muted-foreground mt-1">Verified workspace tasks</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Habit Streaks</CardTitle>
            <Flame className="h-4 w-4 text-warning" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">0</div>
            <p className="text-xs text-muted-foreground mt-1">Daily habits on track</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Retention Rate</CardTitle>
            <BarChart3 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold font-mono">&mdash;</div>
            <p className="text-xs text-muted-foreground mt-1">FSRS flashcard reviews</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

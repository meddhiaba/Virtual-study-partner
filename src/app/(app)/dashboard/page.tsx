import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { LiveDashboardWidgets } from "@/features/dashboard/live-dashboard";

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

      <LiveDashboardWidgets />
    </div>
  );
}

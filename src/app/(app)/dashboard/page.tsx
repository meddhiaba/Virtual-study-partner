import Link from "next/link";
import { CalendarDays, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";
import { LiveDashboardWidgets } from "@/features/dashboard/live-dashboard";

export default async function DashboardPage() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;
  const greetingName = profile?.full_name?.split(" ")[0] || "Learner";
  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="eyebrow mb-2">YOUR PERSONAL STUDY SPACE</p>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Welcome back, {greetingName}
            <span className="text-primary">.</span>
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            A fresh start, a clear plan, and a little progress.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/calendar"
            className={buttonVariants({ variant: "outline" })}
          >
            <CalendarDays className="h-4 w-4" />
            My calendar
          </Link>
          <Link href="/tasks?new=1" className={buttonVariants()}>
            <Plus className="h-4 w-4" />
            New task
          </Link>
        </div>
      </div>
      <LiveDashboardWidgets />
    </div>
  );
}

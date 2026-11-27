import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  Layers,
  Sparkles,
  Users,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const CAPABILITIES = [
  {
    icon: CheckSquare,
    title: "Unified Productivity",
    description:
      "Tasks, Kanban boards, Pomodoro focus sessions, habit streaks, and milestone-driven goals connected in one workspace.",
  },
  {
    icon: Layers,
    title: "Knowledge & FSRS Learning",
    description:
      "Rich-text notes, course chapters, private document library, interactive quizzes, and science-backed FSRS spaced repetition.",
  },
  {
    icon: Sparkles,
    title: "Centralized AI Intelligence",
    description:
      "Streaming assistant, document RAG with citations, study planner, and natural-language scheduling with approval gates.",
  },
  {
    icon: Calendar,
    title: "Smart Time Blocking",
    description:
      "Daily, weekly, and monthly views with conflict detection, course assignment sync, and Google Calendar / ICS support.",
  },
  {
    icon: Users,
    title: "Real-Time Collaboration",
    description:
      "Study groups, role-based permissions, live messaging, LiveKit video meetings, and synchronized whiteboards.",
  },
  {
    icon: ShieldCheck,
    title: "Security by Design",
    description:
      "Supabase Row-Level Security on every table, private signed-URL storage, Zod validation, and strict workspace isolation.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              V2
            </span>
            <span className="text-base tracking-tight">Virtual Study Partner</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/login">
              <Button variant="ghost" size="sm">
                Sign in
              </Button>
            </Link>
            <Link href="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-3xl space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
              <span className="h-2 w-2 rounded-full bg-primary" />
              VSP 2.0 — Personal &amp; Team Workspaces
            </p>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Plan smarter. Learn faster. Achieve more.
            </h1>
            <p className="text-lg text-muted-foreground sm:text-xl leading-relaxed">
              A unified productivity, spaced-repetition learning, and real-time collaboration
              platform built for students, professionals, independent learners, and teams.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/register">
                <Button size="lg" className="gap-2">
                  Start your workspace
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Sign in to VSP 2.0
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="border-t border-border bg-surface/50 py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 max-w-2xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Every workflow connected, zero clutter
              </h2>
              <p className="text-muted-foreground">
                Tasks feed your calendar, documents power your flashcards, and AI respects your
                workspace permissions.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <Card key={cap.title} className="bg-surface">
                    <CardHeader className="pb-2">
                      <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-lg bg-primary/12 text-primary">
                        <Icon className="h-4 w-4" />
                      </div>
                      <CardTitle>{cap.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {cap.description}
                      </p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Virtual Study Partner 2.0</span>
          <span>Plan smarter. Learn faster. Achieve more.</span>
        </div>
      </footer>
    </div>
  );
}

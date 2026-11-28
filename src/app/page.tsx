import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckSquare,
  Layers,
  Sparkles,
  Users,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const CAPABILITIES = [
  {
    icon: CheckSquare,
    title: "Unified Productivity",
    description:
      "Tasks, Kanban boards, Pomodoro focus rings, habit streaks, and milestone-driven goals connected in one workspace.",
  },
  {
    icon: Layers,
    title: "Knowledge & FSRS Learning",
    description:
      "Markdown notes, course chapters, private document library, interactive quizzes, and science-backed FSRS spaced repetition.",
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
      "Conflict-aware planner with timezone support, course deadline sync, and RFC 5545 ICS calendar export.",
  },
  {
    icon: Users,
    title: "Real-Time Collaboration",
    description:
      "Study groups, role-based permissions, live messaging, LiveKit video meetings, and interactive whiteboards.",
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
      <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground shadow-xs">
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

      {/* Hero Split */}
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-primary/10 blur-3xl"
          />
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24 grid gap-12 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.08]">
                Plan smarter. Learn faster. Achieve more.
              </h1>
              <p className="text-lg text-muted-foreground max-w-xl leading-relaxed">
                A unified productivity, FSRS spaced-repetition learning, and real-time
                collaboration workspace built for students, professionals, and teams.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    Open Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" size="lg">
                    Create Account
                  </Button>
                </Link>
              </div>
            </div>

            {/* Interactive Workspace Preview */}
            <div className="lg:col-span-5">
              <div className="elevated-card rounded-2xl border border-border bg-surface p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-border pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Today&apos;s Workspace
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                    <span className="h-2 w-2 rounded-full bg-success" />
                    Synced
                  </span>
                </div>
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between rounded-lg bg-surface-muted/70 px-3 py-2">
                    <span className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 text-success" />
                      Algorithms Problem Set
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">100%</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <span className="font-medium">FSRS Deck: Distributed Systems</span>
                    <span className="font-mono text-xs text-primary">14 due</span>
                  </div>
                  <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                    <span className="font-medium">Focus Block</span>
                    <span className="font-mono text-xs text-muted-foreground">25:00</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities List (Clean editorial 2-column layout instead of 6 identical boxes) */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-12 max-w-2xl space-y-2">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Every workflow connected, zero clutter
              </h2>
              <p className="text-muted-foreground">
                Tasks feed your calendar, documents power your flashcards, and AI respects your
                workspace permissions.
              </p>
            </div>

            <div className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="space-y-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/12 text-primary">
                        <Icon className="h-4 w-4" />
                      </span>
                      <h3 className="font-semibold text-base">{cap.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {cap.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border py-8 text-xs text-muted-foreground">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span>Virtual Study Partner 2.0</span>
          <span>Plan smarter. Learn faster. Achieve more.</span>
        </div>
      </footer>
    </div>
  );
}

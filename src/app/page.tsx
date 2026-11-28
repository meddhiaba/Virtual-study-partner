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
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ProductShowcase } from "@/components/landing/product-showcase";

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

          <nav className="hidden md:flex items-center gap-6 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">
              Features
            </a>
            <Link href="/dashboard" className="hover:text-foreground transition-colors">
              Workspace
            </Link>
            <Link href="/ai" className="hover:text-foreground transition-colors">
              AI Coach
            </Link>
          </nav>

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

      <main className="flex-1">
        {/* Hero + Interactive Product Window */}
        <section className="relative overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(#7464E9_1px,transparent_1px)] [background-size:24px_24px] opacity-[0.07] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,#000_60%,transparent_100%)]"
          />

          <div className="relative mx-auto max-w-6xl px-4 pt-14 pb-16 sm:px-6 sm:pt-20 sm:pb-24 space-y-12">
            <div className="mx-auto max-w-3xl text-center space-y-5">
              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl leading-[1.06]">
                Plan smarter. Learn faster. Achieve more.
              </h1>
              <p className="mx-auto text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                A unified productivity, FSRS spaced-repetition learning, and real-time
                collaboration workspace built for students, engineers, and study teams.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link href="/dashboard">
                  <Button size="lg" className="gap-2">
                    Open Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link href="/register">
                  <Button variant="outline" size="lg">
                    Create Free Account
                  </Button>
                </Link>
              </div>
            </div>

            <ProductShowcase />
          </div>
        </section>

        {/* Capabilities Editorial Grid */}
        <section id="features" className="py-16 sm:py-24">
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

            <div className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div key={cap.title} className="space-y-2.5">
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

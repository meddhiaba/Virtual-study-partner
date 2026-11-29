import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  Check,
  CheckSquare,
  Layers,
  Sparkles,
  Timer,
  Users,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { ProductShowcase } from "@/components/landing/product-showcase";

const features = [
  {
    icon: CheckSquare,
    title: "A little structure. A lot less stress.",
    description:
      "Get tasks out of your head and into a plan. Keep deadlines, habits, and goals in one calm workspace.",
    href: "/tasks",
    label: "Organize your day",
    color: "bg-primary/10 text-primary",
  },
  {
    icon: Layers,
    title: "Make what you learn stick.",
    description:
      "Bring your notes together, test yourself with quizzes, and revisit flashcards with spaced repetition.",
    href: "/flashcards",
    label: "Explore study tools",
    color: "bg-success/10 text-success",
  },
  {
    icon: Users,
    title: "Better, together.",
    description:
      "Find your study rhythm with groups, shared conversations, and a whiteboard for your next big idea.",
    href: "/groups",
    label: "Find your study space",
    color: "bg-warning/10 text-warning",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <header className="border-b border-border bg-surface/90">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-3"
            aria-label="Virtual Study Partner home"
          >
            <span className="brand-mark">
              <BookOpen className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">
              study<span className="text-primary">partner</span>
              <span className="ml-2 hidden text-xs font-medium text-muted-foreground sm:inline">
                V2
              </span>
            </span>
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 text-sm font-medium text-muted-foreground lg:flex"
          >
            <a href="#features" className="hover:text-primary">
              Why Study Partner
            </a>
            <a href="#how-it-works" className="hover:text-primary">
              How it works
            </a>
            <Link href="/dashboard" className="hover:text-primary">
              Workspace
            </Link>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link href="/login" className="hidden text-sm font-medium sm:block">
              Sign in
            </Link>
            <Link href="/register" className={buttonVariants({ size: "sm" })}>
              Get started
            </Link>
          </div>
        </div>
      </header>
      <main id="main-content">
        <section className="landing-hero relative overflow-hidden">
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:py-28">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-surface px-3.5 py-2 text-sm font-medium text-primary">
                <Sparkles className="h-4 w-4" /> A little help. A lot of
                possibility.
              </span>
              <h1 className="mt-7 text-5xl font-semibold leading-[1.09] tracking-[-0.055em] sm:text-6xl xl:text-7xl">
                Plan smarter.
                <br />
                Learn faster.
                <br />
                <span className="text-primary">Achieve more.</span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                Big ambitions, busy days. Make room for what matters with a
                study space that brings your plans, learning, and focus
                together.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/dashboard"
                  className={buttonVariants({ size: "lg" })}
                >
                  Open your workspace
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Create an account
                </Link>
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-4 w-4 text-success" /> Try the workspace
                right in your browser.
              </p>
            </div>
            <div className="relative min-w-0">
              <div className="mb-4 flex items-center justify-between px-1 text-sm">
                <span className="font-medium">
                  Less scattered. More focused.
                </span>
                <span className="text-muted-foreground">A peek inside</span>
              </div>
              <ProductShowcase />
              <div className="mx-5 mt-5 flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-sm">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-success/10 text-success">
                  <Timer className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-sm font-semibold">
                    Small steps make big progress.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    One task. One session. One day at a time.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
        <section
          id="features"
          className="scroll-mt-8 border-y border-border bg-surface py-16 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div>
                <p className="eyebrow">YOUR SPACE TO GROW</p>
                <h2 className="mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-4xl">
                  Everything you need.
                  <br />
                  Room to think.
                </h2>
              </div>
              <p className="max-w-sm text-muted-foreground">
                From the first lecture to the final revision, build a routine
                that works for you.
              </p>
            </div>
            <div className="grid gap-5 md:grid-cols-3">
              {features.map(({ icon: Icon, ...feature }) => (
                <Link
                  key={feature.title}
                  href={feature.href}
                  className="card-interactive rounded-3xl border border-border bg-background p-7"
                >
                  <span
                    className={`mb-8 flex h-12 w-12 items-center justify-center rounded-2xl ${feature.color}`}
                  >
                    <Icon className="h-6 w-6" />
                  </span>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                  <p className="mt-6 text-sm font-semibold text-primary">
                    {feature.label}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
        <section
          id="how-it-works"
          className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2 lg:gap-20"
        >
          <div>
            <p className="eyebrow">FIND YOUR RHYTHM</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">
              A good study day starts
              <br />
              with a simple plan.
            </h2>
            <p className="mt-5 max-w-md text-muted-foreground">
              You don’t need to do everything at once. Give your next step a
              place to start.
            </p>
            <Link
              href="/dashboard"
              className={buttonVariants({ className: "mt-7", size: "lg" })}
            >
              Make space for your goals
            </Link>
          </div>
          <div className="space-y-6">
            {[
              {
                icon: CalendarDays,
                title: "Make a plan you can actually follow",
                text: "Choose your priorities and give them a time in your calendar.",
              },
              {
                icon: Timer,
                title: "Protect a little time to focus",
                text: "Start a Pomodoro session and give one thing your full attention.",
              },
              {
                icon: Sparkles,
                title: "Get a hand when you need one",
                text: "Open your AI study coach to work through a question or plan a revision.",
              },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-border bg-surface text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-1 text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-border px-5 py-7 text-sm text-muted-foreground">
        <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-3">
          <span>Virtual Study Partner 2.0</span>
          <span>Made for a little more progress, every day.</span>
        </div>
      </footer>
    </div>
  );
}

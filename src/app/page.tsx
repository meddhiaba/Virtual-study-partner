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
import {
  VspCampusHeroArtwork,
  VspCompanionAvatar,
  VspStickerBadge,
} from "@/components/shared/vsp-visual-world";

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
            <span className="text-lg font-bold tracking-tight font-display">
              study<span className="text-primary">partner</span>
              <span className="vsp-sticker-lime ml-2 hidden rounded-full px-2 py-0.5 text-[11px] font-bold sm:inline">
                V4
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
              <VspStickerBadge tone="aqua">
                <Sparkles className="h-3.5 w-3.5" /> Digital Learning Playground
              </VspStickerBadge>
              <h1 className="mt-6 text-5xl font-bold leading-[1.06] tracking-[-0.045em] sm:text-6xl xl:text-7xl">
                Plan smarter.
                <br />
                Learn faster.
                <br />
                <span className="bg-gradient-to-r from-[#7955FF] via-[#FF587C] to-[#24D8D1] bg-clip-text text-transparent">
                  Achieve more.
                </span>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">
                Your creative studio, academic planner, and social study campus
                in one lively workspace — built for real progress without the
                corporate clutter.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/dashboard"
                  className={buttonVariants({
                    size: "lg",
                    className: "vsp-gradient-violet-coral border-0 shadow-md",
                  })}
                >
                  Open your workspace
                </Link>
                <Link
                  href="/studio"
                  className={buttonVariants({ variant: "outline", size: "lg" })}
                >
                  Explore Learning Studio
                </Link>
                <Link
                  href="/register"
                  className={buttonVariants({ variant: "ghost", size: "lg" })}
                >
                  Create an account
                </Link>
              </div>
              <div className="mt-6 flex items-center gap-3">
                <VspCompanionAvatar mood="celebrating" size={38} />
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-success" /> Try the workspace
                  right in your browser — no friction.
                </p>
              </div>
            </div>
            <div className="relative min-w-0">
              <div className="mb-4 flex items-center justify-between px-1 text-sm">
                <span className="font-semibold">
                  What are we learning today?
                </span>
                <VspCampusHeroArtwork />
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

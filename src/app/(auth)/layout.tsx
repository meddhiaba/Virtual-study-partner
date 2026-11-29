import Link from "next/link";
import { BookOpen, Check, Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/shared/theme-toggle";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#28243F] p-12 text-white lg:flex xl:p-16">
        <Link
          href="/"
          className="flex items-center gap-3 text-lg font-semibold"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <BookOpen className="h-5 w-5" />
          </span>
          studypartner
        </Link>
        <div className="relative z-10 my-16 max-w-md">
          <span className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-2 text-sm text-[#D8D0F1]">
            <Sparkles className="h-4 w-4" /> Your next chapter starts here.
          </span>
          <h2 className="text-5xl font-semibold leading-[1.15] tracking-tight xl:text-6xl">
            Big goals.
            <br />
            Small steps.
            <br />
            <span className="text-[#D8F3B0]">Your pace.</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-[#CCC5DF]">
            A calmer space to plan your days, grow your knowledge, and make
            progress that feels good.
          </p>
          <div className="mt-8 space-y-3 text-sm text-[#E6E1F3]">
            {[
              "Your plans and learning, together",
              "Focus tools for your everyday rhythm",
              "A study coach when you need a hand",
            ].map((text) => (
              <p key={text} className="flex items-center gap-3">
                <Check className="h-4 w-4 text-[#D8F3B0]" />
                {text}
              </p>
            ))}
          </div>
        </div>
        <p className="text-sm text-[#CCC5DF]">
          Plan smarter. Learn faster. Achieve more.
        </p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full border-[60px] border-white/5"
        />
      </aside>
      <div className="flex min-w-0 flex-col">
        <header className="flex items-center justify-between px-6 py-5 sm:px-10">
          <Link
            href="/"
            className="text-sm font-medium text-muted-foreground hover:text-primary"
          >
            Back to Study Partner
          </Link>
          <ThemeToggle />
        </header>
        <main className="flex flex-1 flex-col justify-center">{children}</main>
        <p className="px-6 py-6 text-center text-sm text-muted-foreground">
          A little more progress, every day.
        </p>
      </div>
    </div>
  );
}

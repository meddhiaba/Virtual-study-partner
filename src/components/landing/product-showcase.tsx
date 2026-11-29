"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Check,
  CheckSquare,
  Layers,
  Sparkles,
  Timer,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const tabs = [
  { id: "tasks", label: "Plan", icon: CheckSquare },
  { id: "cards", label: "Learn", icon: Layers },
  { id: "focus", label: "Focus", icon: Timer },
] as const;

export function ProductShowcase() {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("tasks");
  const [completed, setCompleted] = useState([false, false, true]);
  const [revealed, setRevealed] = useState(false);
  return (
    <div className="overflow-hidden rounded-3xl border border-border bg-surface shadow-[0_24px_80px_-30px_rgba(65,45,130,0.3)]">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <span className="flex items-center gap-2 text-sm font-semibold">
          <BookOpen className="h-4 w-4 text-primary" /> My study space
        </span>
        <span className="rounded-full bg-surface-muted px-2.5 py-1 text-xs text-muted-foreground">
          Interactive preview
        </span>
      </div>
      <div className="p-5 sm:p-7">
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            A FRESH START
          </p>
          <h2 className="mt-2 text-2xl font-semibold">You’ve got this.</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Let’s make a little progress today.
          </p>
        </div>
        <div
          className="mb-6 grid grid-cols-3 gap-1 rounded-xl bg-surface-muted p-1"
          aria-label="Preview sections"
        >
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              aria-pressed={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-colors",
                tab === id
                  ? "bg-surface text-primary shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>
        <div className="min-h-[224px]">
          {tab === "tasks" && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold">One thing at a time</h3>
                <span className="text-xs text-muted-foreground">
                  Example tasks
                </span>
              </div>
              <div className="space-y-2">
                {[
                  "Review today’s lecture notes",
                  "Make time for a focus session",
                  "Set a goal for the week",
                ].map((title, i) => (
                  <button
                    key={title}
                    type="button"
                    aria-pressed={completed[i]}
                    onClick={() =>
                      setCompleted((items) =>
                        items.map((value, j) => (j === i ? !value : value)),
                      )
                    }
                    className="flex w-full items-center gap-3 rounded-xl border border-border p-3.5 text-left text-sm hover:bg-surface-muted"
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                        completed[i]
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border",
                      )}
                    >
                      {completed[i] && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <span
                      className={cn(
                        completed[i] && "text-muted-foreground line-through",
                      )}
                    >
                      {title}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
          {tab === "cards" && (
            <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-center">
              <p className="text-xs font-medium text-primary">
                EXAMPLE FLASHCARD · STUDY SKILLS
              </p>
              <h3 className="mt-4 text-lg font-semibold">
                What is active recall?
              </h3>
              <p className="my-4 text-sm text-muted-foreground">
                {revealed
                  ? "Retrieving information from memory, instead of simply reading it again."
                  : "Pause for a moment. Can you explain it in your own words?"}
              </p>
              <button
                type="button"
                onClick={() => setRevealed(!revealed)}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                {revealed ? "Hide answer" : "Reveal answer"}
              </button>
            </div>
          )}
          {tab === "focus" && (
            <div className="rounded-2xl bg-[#26233F] p-5 text-center text-white">
              <p className="text-sm text-[#CCC5E9]">
                A little time, just for this.
              </p>
              <p className="my-3 font-mono text-5xl tracking-tight">25:00</p>
              <p className="mb-4 text-xs text-[#CCC5E9]">
                Suggested focus session
              </p>
              <Link
                href="/focus"
                className={buttonVariants({
                  size: "sm",
                  className: "bg-[#D8F3B0] text-[#26351C] hover:bg-[#C9E99B]",
                })}
              >
                Start your session
              </Link>
            </div>
          )}
        </div>
        <Link
          href="/ai"
          className="mt-5 flex items-center gap-2 border-t border-border pt-4 text-sm text-primary"
        >
          <Sparkles className="h-4 w-4" /> A study coach, whenever you need a
          hand.
        </Link>
      </div>
    </div>
  );
}

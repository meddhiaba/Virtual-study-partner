"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Circle,
  Sparkles,
  Layers,
  Timer,
  CheckSquare,
  Calendar,
  Flame,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ActiveTabPill } from "@/components/ui/motion";

type PreviewTab = "tasks" | "flashcards" | "ai" | "focus";

export function ProductShowcase() {
  const [tab, setTab] = useState<PreviewTab>("tasks");

  return (
    <div className="elevated-card overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
      {/* Realistic App Window Chrome */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-surface-muted/50 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-error/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-warning/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-success/70" />
          <span className="ml-2 font-mono text-[11px] text-muted-foreground">
            app.vsp2.dev / workspace
          </span>
        </div>

        <div className="inline-flex rounded-lg border border-border bg-surface p-0.5">
          {(
            [
              { id: "tasks", label: "Tasks", icon: CheckSquare },
              { id: "flashcards", label: "FSRS", icon: Layers },
              { id: "ai", label: "AI Coach", icon: Sparkles },
              { id: "focus", label: "Focus", icon: Timer },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={cn(
                  "relative z-0 flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                  tab === item.id
                    ? "text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tab === item.id && <ActiveTabPill layoutId="landing-preview-tab" />}
                <Icon className="h-3 w-3" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* App Body Preview */}
      <div className="grid md:grid-cols-12 min-h-[340px]">
        {/* Mini Sidebar */}
        <div className="hidden md:flex md:col-span-3 flex-col justify-between border-r border-border bg-surface-muted/30 p-3 text-xs">
          <div className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              CS Fall Semester
            </div>
            {[
              { label: "Today's Queue", icon: CheckSquare, active: tab === "tasks" },
              { label: "Calendar", icon: Calendar, active: false },
              { label: "FSRS Decks", icon: Layers, active: tab === "flashcards" },
              { label: "AI Study Coach", icon: Sparkles, active: tab === "ai" },
              { label: "Focus Timer", icon: Timer, active: tab === "focus" },
            ].map((nav) => {
              const Icon = nav.icon;
              return (
                <div
                  key={nav.label}
                  className={cn(
                    "flex items-center gap-2 rounded-md px-2 py-1.5 font-medium",
                    nav.active
                      ? "bg-primary/12 text-primary"
                      : "text-muted-foreground"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {nav.label}
                </div>
              );
            })}
          </div>

          <div className="rounded-lg border border-border bg-surface p-2.5 space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium">Study Streak</span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-warning">
                <Flame className="h-3 w-3" /> 14d
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-surface-muted overflow-hidden">
              <div className="h-full w-4/5 rounded-full bg-primary" />
            </div>
          </div>
        </div>

        {/* Main Interactive Pane */}
        <div className="md:col-span-9 p-5 sm:p-6 bg-background/40">
          {tab === "tasks" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Distributed Systems — Week 7</h3>
                  <p className="text-xs text-muted-foreground">3 open priorities &bull; synced to Calendar</p>
                </div>
                <span className="rounded-md bg-primary/12 px-2 py-0.5 text-xs font-medium text-primary">
                  In Progress
                </span>
              </div>
              <div className="divide-y divide-border rounded-xl border border-border bg-surface">
                {[
                  { title: "Implement Raft leader election state machine", tag: "Urgent", done: true },
                  { title: "Review Paxos vs Raft consensus notes", tag: "High", done: false },
                  { title: "Complete 18 due FSRS flashcards", tag: "Medium", done: false },
                ].map((item) => (
                  <div key={item.title} className="flex items-center justify-between px-3.5 py-2.5 text-xs sm:text-sm">
                    <span className="flex items-center gap-2.5">
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <span className={item.done ? "line-through text-muted-foreground" : "font-medium"}>
                        {item.title}
                      </span>
                    </span>
                    <span className="rounded bg-surface-muted px-2 py-0.5 text-[11px] text-muted-foreground">
                      {item.tag}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === "flashcards" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Deck: Operating Systems &bull; FSRS v5
                </span>
                <span className="font-mono text-xs text-primary">Card 4 / 18</span>
              </div>
              <div className="rounded-xl border border-border bg-surface p-6 text-center space-y-4">
                <p className="text-base font-medium">
                  What is the difference between a mutex and a counting semaphore?
                </p>
                <p className="text-xs text-muted-foreground">
                  A mutex enforces strict ownership (same thread unlocks), while a semaphore is a signaling counter for N resources.
                </p>
                <div className="grid grid-cols-4 gap-2 pt-2 max-w-md mx-auto text-xs">
                  <span className="rounded-lg border border-error/30 bg-error/10 py-1.5 font-medium text-error">Again (1m)</span>
                  <span className="rounded-lg border border-border py-1.5 font-medium">Hard (10m)</span>
                  <span className="rounded-lg bg-primary py-1.5 font-medium text-primary-foreground">Good (4d)</span>
                  <span className="rounded-lg border border-border py-1.5 font-medium">Easy (9d)</span>
                </div>
              </div>
            </div>
          )}

          {tab === "ai" && (
            <div className="space-y-3">
              <div className="rounded-xl bg-surface-muted/70 px-3.5 py-2.5 text-xs sm:text-sm">
                <span className="font-semibold text-primary">You: </span>
                Build a 3-day revision plan for my Distributed Systems midterm from my uploaded PDFs.
              </div>
              <div className="rounded-xl border border-border bg-surface p-4 text-xs sm:text-sm space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                  <Sparkles className="h-3.5 w-3.5" />
                  VSP AI Study Coach (Cited: Lecture_04.pdf, p.12)
                </div>
                <p className="text-muted-foreground leading-relaxed">
                  Proposed schedule: Day 1 focuses on Lamport Clocks &amp; Vector Clocks (45m Focus + 12 flashcards). Day 2 covers Raft Consensus. Ready to add 4 tasks to your workspace?
                </p>
                <div className="flex gap-2 pt-1">
                  <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-foreground">
                    Approve &amp; Schedule
                  </span>
                  <span className="rounded-md border border-border px-2.5 py-1 text-xs font-medium">
                    Edit Plan
                  </span>
                </div>
              </div>
            </div>
          )}

          {tab === "focus" && (
            <div className="flex flex-col items-center justify-center py-6 space-y-3">
              <div className="font-mono text-5xl font-bold tracking-tight tabular-nums">
                24:18
              </div>
              <p className="text-xs text-muted-foreground">
                Linked to: <strong className="text-foreground">Distributed Systems Midterm</strong>
              </p>
              <span className="rounded-lg bg-primary px-4 py-1.5 text-xs font-medium text-primary-foreground">
                Deep Work Active
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

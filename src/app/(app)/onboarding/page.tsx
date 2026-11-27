"use client";

import { useState } from "react";
import { saveOnboardingAction } from "@/actions/onboarding";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { UsagePersona } from "@/types/database";

const PERSONAS: Array<{ id: UsagePersona; label: string; desc: string }> = [
  { id: "student", label: "Student", desc: "Courses, flashcards, quizzes, study planner, focus" },
  { id: "professional", label: "Professional", desc: "Tasks, calendar, goals, meetings, analytics" },
  { id: "personal", label: "Personal", desc: "Habits, goals, notes, daily planner" },
  { id: "independent_learner", label: "Independent Learner", desc: "Notes, FSRS, AI research, mind maps" },
  { id: "team", label: "Team", desc: "Shared workspaces, groups, messaging, whiteboards" },
];

const MODULES = [
  { id: "dashboard", label: "Smart Dashboard" },
  { id: "tasks", label: "Tasks & Kanban" },
  { id: "calendar", label: "Calendar & Planner" },
  { id: "focus", label: "Pomodoro Focus" },
  { id: "habits", label: "Habit Tracker" },
  { id: "goals", label: "Goals & Milestones" },
  { id: "notes", label: "Notes Editor" },
  { id: "courses", label: "Courses" },
  { id: "flashcards", label: "Flashcards & FSRS" },
  { id: "quizzes", label: "Interactive Quizzes" },
  { id: "documents", label: "Document Library" },
  { id: "ai", label: "AI Assistant" },
];

export default function OnboardingPage() {
  const [persona, setPersona] = useState<UsagePersona>("student");
  const [selectedModules, setSelectedModules] = useState<string[]>(
    MODULES.map((m) => m.id)
  );
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    setSaving(true);
    setError(null);
    const res = await saveOnboardingAction({
      persona,
      enabledModules: selectedModules,
    });
    if (res?.error) {
      setError(res.error);
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Personalize your workspace</h1>
        <p className="text-sm text-muted-foreground">
          Choose your primary workflow and enable the modules you want in your sidebar.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-2.5 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>1. How will you primarily use VSP 2.0?</CardTitle>
          <CardDescription>You can change this anytime in Settings.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2">
          {PERSONAS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPersona(p.id)}
              className={cn(
                "rounded-xl border p-3.5 text-left transition-colors cursor-pointer",
                persona === p.id
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-surface-muted"
              )}
            >
              <div className="font-medium text-sm">{p.label}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{p.desc}</div>
            </button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>2. Active Modules</CardTitle>
          <CardDescription>
            Toggle modules to keep your workspace focused.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-2.5 sm:grid-cols-3">
          {MODULES.map((m) => {
            const active = selectedModules.includes(m.id);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggleModule(m.id)}
                className={cn(
                  "rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer",
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:bg-surface-muted"
                )}
              >
                {m.label}
              </button>
            );
          })}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSubmit} disabled={saving || selectedModules.length === 0}>
          {saving ? "Saving..." : "Save & Continue to Dashboard"}
        </Button>
      </div>
    </div>
  );
}

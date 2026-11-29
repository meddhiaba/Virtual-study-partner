"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import Link from "next/link";
import {
  Sun,
  Moon,
  Monitor,
  User,
  Sliders,
  Database,
  Download,
  Trash2,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import { ActiveTabPill } from "@/components/ui/motion";
import { InclusivePreferencesPanel } from "@/lib/i18n/preferences-context";
import { cn } from "@/lib/utils";

type TabId = "general" | "appearance" | "data";

export default function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<TabId>("general");
  const [displayName, setDisplayName] = usePersistentState("vsp2:profile:name", "Learner");
  const [persona, setPersona] = usePersistentState("vsp2:profile:persona", "student");

  const clearLocalData = () => {
    const keys = Object.keys(window.localStorage).filter((k) => k.startsWith("vsp2:"));
    keys.forEach((k) => window.localStorage.removeItem(k));
    toast.success(`Cleared ${keys.length} local workspace stores`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Workspace Settings</h1>
        <p className="text-sm text-muted-foreground">
          Customize your profile, theme, persona, and data synchronization.
        </p>
      </div>

      {/* Modern Segmented Tabs */}
      <div className="inline-flex rounded-xl border border-border bg-surface p-1 shadow-2xs">
        {(
          [
            { id: "general", label: "Profile & Persona", icon: User },
            { id: "appearance", label: "Appearance", icon: Sliders },
            { id: "data", label: "Sync & Export", icon: Database },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                "relative z-0 flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer",
                tab === item.id
                  ? "text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab === item.id && <ActiveTabPill layoutId="settings-tab-pill" />}
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "general" && (
        <div className="elevated-card rounded-xl border border-border bg-surface divide-y divide-border">
          <div className="p-6 space-y-4">
            <div>
              <h2 className="text-sm font-semibold">Profile Identity</h2>
              <p className="text-xs text-muted-foreground">
                Shown across your dashboard and study group activity.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="display-name" className="text-xs font-medium">
                  Display Name
                </label>
                <Input
                  id="display-name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="persona-select" className="text-xs font-medium">
                  Primary Persona
                </label>
                <select
                  id="persona-select"
                  value={persona}
                  onChange={(e) => {
                    setPersona(e.target.value);
                    toast.success("Persona updated");
                  }}
                  className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm"
                >
                  <option value="student">Student</option>
                  <option value="professional">Professional</option>
                  <option value="personal">Personal</option>
                  <option value="independent_learner">Independent Learner</option>
                  <option value="team">Team</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-6">
            <div>
              <h3 className="text-sm font-semibold">Module Onboarding</h3>
              <p className="text-xs text-muted-foreground">
                Re-run the guided setup to customize active modules.
              </p>
            </div>
            <Link href="/onboarding">
              <Button variant="outline" size="sm">
                Open Onboarding
              </Button>
            </Link>
          </div>
        </div>
      )}

      {tab === "appearance" && (
        <div className="elevated-card rounded-xl border border-border bg-surface p-6 space-y-4">
          <div>
            <h2 className="text-sm font-semibold">Interface Theme</h2>
            <p className="text-xs text-muted-foreground">
              Select Light, Dark, or follow your operating system preference.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {(
              [
                { id: "light", label: "Light", icon: Sun, preview: "bg-[#F5F6FA] border-[#E4E7F0]" },
                { id: "dark", label: "Dark", icon: Moon, preview: "bg-[#0B0D14] border-[#232A3E]" },
                { id: "system", label: "System", icon: Monitor, preview: "bg-gradient-to-r from-[#F5F6FA] to-[#0B0D14]" },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = theme === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTheme(opt.id)}
                  className={cn(
                    "rounded-xl border p-3 text-left transition-all cursor-pointer",
                    active
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-border hover:bg-surface-muted/50"
                  )}
                >
                  <div className={cn("h-14 w-full rounded-lg border mb-2.5", opt.preview)} />
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className="flex items-center gap-1.5">
                      <Icon className="h-3.5 w-3.5" />
                      {opt.label}
                    </span>
                    {active && <Check className="h-4 w-4 text-primary" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {tab === "data" && (
        <div className="elevated-card rounded-xl border border-border bg-surface divide-y divide-border">
          <div className="flex items-center justify-between p-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold">Storage Mode</h2>
                <Badge variant="warning">Local Browser Sync</Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Data persists in your browser. Add Supabase credentials in{" "}
                <code className="font-mono">.env.local</code> for multi-device cloud sync.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between p-6">
            <div>
              <h3 className="text-sm font-semibold">Export Calendar (.ics)</h3>
              <p className="text-xs text-muted-foreground">
                Download an RFC 5545 calendar file compatible with Google &amp; Apple Calendar.
              </p>
            </div>
            <a href="/api/integrations/ics" download="vsp-calendar.ics">
              <Button variant="outline" size="sm" className="gap-1.5">
                <Download className="h-3.5 w-3.5" />
                Export ICS
              </Button>
            </a>
          </div>

          <div className="flex items-center justify-between p-6">
            <div>
              <h3 className="text-sm font-semibold text-error">Reset Local Data</h3>
              <p className="text-xs text-muted-foreground">
                Clear all locally stored tasks, notes, goals, habits, and flashcards.
              </p>
            </div>
            <Button variant="destructive" size="sm" onClick={clearLocalData} className="gap-1.5">
              <Trash2 className="h-3.5 w-3.5" />
              Clear Local Data
            </Button>
          </div>
        </div>
      )}

      <InclusivePreferencesPanel />
    </div>
  );
}

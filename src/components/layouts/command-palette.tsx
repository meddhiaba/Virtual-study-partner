"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useDialogFocus } from "@/hooks/use-dialog-focus";
import {
  Search,
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Timer,
  Flame,
  Target,
  FileText,
  BookOpen,
  Layers,
  Sparkles,
  Users,
  Settings,
} from "lucide-react";

const COMMAND_ITEMS = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    group: "Navigate",
  },
  {
    label: "Tasks & Kanban",
    href: "/tasks",
    icon: CheckSquare,
    group: "Productivity",
  },
  {
    label: "Calendar & Planner",
    href: "/calendar",
    icon: Calendar,
    group: "Productivity",
  },
  {
    label: "Focus Mode (Pomodoro)",
    href: "/focus",
    icon: Timer,
    group: "Productivity",
  },
  {
    label: "Habit Tracker",
    href: "/habits",
    icon: Flame,
    group: "Productivity",
  },
  {
    label: "Goals & Milestones",
    href: "/goals",
    icon: Target,
    group: "Productivity",
  },
  { label: "Notes Editor", href: "/notes", icon: FileText, group: "Learning" },
  { label: "Courses", href: "/courses", icon: BookOpen, group: "Learning" },
  {
    label: "Flashcards & FSRS",
    href: "/flashcards",
    icon: Layers,
    group: "Learning",
  },
  { label: "AI Assistant", href: "/ai", icon: Sparkles, group: "Intelligence" },
  {
    label: "Study Groups",
    href: "/groups",
    icon: Users,
    group: "Collaboration",
  },
  {
    label: "Settings & Preferences",
    href: "/settings",
    icon: Settings,
    group: "System",
  },
];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [query, setQuery] = useState("");
  const router = useRouter();
  const dialogRef = useDialogFocus(open, () => onOpenChange(false));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      ref={dialogRef}
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-[15vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      onClick={() => onOpenChange(false)}
    >
      <div
        className="w-full max-w-lg rounded-xl border border-border bg-surface shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2 border-b border-border px-3 py-2.5">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            aria-label="Search workspace pages"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Where would you like to go?"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <kbd className="rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-1.5">
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No matching commands found.
            </p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.href}
                  type="button"
                  onClick={() => {
                    onOpenChange(false);
                    setQuery("");
                    router.push(item.href);
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm hover:bg-surface-muted transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4 text-primary" />
                    <span>{item.label}</span>
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

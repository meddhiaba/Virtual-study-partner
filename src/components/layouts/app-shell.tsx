"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SilkPageEnter } from "@/components/ui/motion";
import {
  LayoutDashboard,
  CheckSquare,
  Calendar,
  Timer,
  Flame,
  Target,
  FileText,
  BookOpen,
  Layers,
  FolderOpen,
  Sparkles,
  Users,
  MessageSquare,
  Video,
  BarChart3,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Plus,
  Bell,
  Menu,
  X,
  LogOut,
  ChevronRight,
  Network,
  PenTool,
  FileStack,
  GitBranch,
  Mic,
  Globe,
  Film,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { CommandPalette } from "@/components/layouts/command-palette";
import { signOutAction } from "@/actions/auth";
import type { Profile, Workspace, WorkspaceRole } from "@/types/database";

const NAV_SECTIONS = [
  {
    title: "Productivity",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
      { label: "Tasks", href: "/tasks", icon: CheckSquare },
      { label: "Calendar", href: "/calendar", icon: Calendar },
      { label: "Focus Mode", href: "/focus", icon: Timer },
      { label: "Habits", href: "/habits", icon: Flame },
      { label: "Goals", href: "/goals", icon: Target },
    ],
  },
  {
    title: "Knowledge",
    items: [
      { label: "Notes", href: "/notes", icon: FileText },
      { label: "Courses", href: "/courses", icon: BookOpen },
      { label: "Flashcards", href: "/flashcards", icon: Layers },
      { label: "Documents", href: "/documents", icon: FolderOpen },
    ],
  },
  {
    title: "Intelligence & Team",
    items: [
      { label: "AI Assistant", href: "/ai", icon: Sparkles },
      { label: "Study Groups", href: "/groups", icon: Users },
      { label: "Messages", href: "/messages", icon: MessageSquare },
      { label: "Meetings", href: "/meetings", icon: Video },
      { label: "Whiteboard", href: "/whiteboard", icon: PenTool },
      { label: "Analytics", href: "/analytics", icon: BarChart3 },
    ],
  },
  {
    title: "Visuals & Labs",
    items: [
      { label: "Mind Maps", href: "/visuals", icon: Network },
      { label: "PDF Tools", href: "/tools/pdf", icon: FileStack },
      { label: "GitHub Repo", href: "/github", icon: GitBranch },
      { label: "Web Research", href: "/research", icon: Globe },
      { label: "Voice AI", href: "/voice", icon: Mic },
      { label: "Edu Video", href: "/video", icon: Film },
    ],
  },
];

export function AppShell({
  children,
  profile,
  workspaces,
  localMode = false,
}: {
  children: ReactNode;
  profile: Profile | null;
  workspaces: Array<Workspace & { role: WorkspaceRole }>;
  localMode?: boolean;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const [activeWorkspaceId, setActiveWorkspaceId] = useState(
    workspaces[0]?.id ?? ""
  );

  const segments = pathname.split("/").filter(Boolean);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Brand + Workspace Switcher */}
      <div className="flex h-14 items-center justify-between border-b border-border px-3">
        {!collapsed && (
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-xs font-bold text-primary-foreground">
              V2
            </span>
            <span className="truncate text-sm">VSP 2.0</span>
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </Button>
      </div>

      {!collapsed && workspaces.length > 0 && (
        <div className="border-b border-border p-3">
          <label htmlFor="workspace-switcher" className="sr-only">
            Active workspace
          </label>
          <select
            id="workspace-switcher"
            value={activeWorkspaceId}
            onChange={(e) => setActiveWorkspaceId(e.target.value)}
            className="w-full rounded-lg border border-border bg-surface-muted px-2.5 py-1.5 text-xs font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {workspaces.map((ws) => (
              <option key={ws.id} value={ws.id}>
                {ws.name} ({ws.role})
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-5" aria-label="Primary navigation">
        {NAV_SECTIONS.map((section) => (
          <div key={section.title}>
            {!collapsed && (
              <p className="mb-1.5 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      title={collapsed ? item.label : undefined}
                      className={cn(
                        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                        active
                          ? "bg-primary/12 text-primary"
                          : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                        collapsed && "justify-center px-2"
                      )}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      {!collapsed && <span className="truncate">{item.label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer user + settings */}
      <div className="border-t border-border p-2 space-y-1">
        {!collapsed && localMode && (
          <Link
            href="/settings"
            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11px] font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground"
            title="Running with local browser persistence. Configure .env.local for cloud sync."
          >
            <span className="h-2 w-2 rounded-full bg-warning shrink-0" />
            <span className="truncate">Local Mode (Browser Sync)</span>
          </Link>
        )}
        <Link
          href="/settings"
          className={cn(
            "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground",
            collapsed && "justify-center"
          )}
        >
          <Settings className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className={cn(
              "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-muted hover:text-error cursor-pointer",
              collapsed && "justify-center"
            )}
          >
            <LogOut className="h-4 w-4 shrink-0" />
            {!collapsed && <span>Sign out</span>}
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={cn(
          "hidden md:flex flex-col border-r border-border bg-surface transition-[width] duration-150 shrink-0",
          collapsed ? "w-16" : "w-60"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="fixed inset-0 z-50 flex lg:hidden bg-black/50"
            onClick={() => setMobileOpen(false)}
          >
            <motion.aside
              initial={{ transform: reduceMotion ? "translateX(0)" : "translateX(-100%)", opacity: 0 }}
              animate={{ transform: "translateX(0)", opacity: 1 }}
              exit={{ transform: reduceMotion ? "translateX(0)" : "translateX(-100%)", opacity: 0 }}
              transition={{ duration: 0.25, ease: [0.32, 0.72, 0, 1] }}
              className="w-64 bg-surface border-r border-border h-full flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-end p-2 border-b border-border">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              {sidebarContent}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-border bg-surface/90 backdrop-blur-xs px-4">
          <div className="flex items-center gap-2 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <nav aria-label="Breadcrumb" className="hidden sm:flex items-center gap-1 text-sm">
              {segments.map((seg, i) => (
                <span key={seg} className="flex items-center gap-1 capitalize">
                  {i > 0 && <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />}
                  <span
                    className={
                      i === segments.length - 1
                        ? "font-medium text-foreground"
                        : "text-muted-foreground"
                    }
                  >
                    {seg.replace(/-/g, " ")}
                  </span>
                </span>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setCmdOpen(true)}
              className="gap-2 text-muted-foreground"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden md:inline">Search...</span>
              <kbd className="hidden sm:inline rounded border border-border bg-surface-muted px-1.5 py-0.5 text-[10px] font-mono">
                ⌘K
              </kbd>
            </Button>

            <Link href="/tasks?new=1">
              <Button size="sm" className="gap-1.5">
                <Plus className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Quick Create</span>
              </Button>
            </Link>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setAiOpen(!aiOpen)}
              aria-label="Toggle AI Assistant panel"
              title="AI Assistant"
            >
              <Sparkles className="h-4 w-4 text-primary" />
            </Button>

            <Link href="/notifications" aria-label="Notifications">
              <Button variant="ghost" size="icon">
                <Bell className="h-4 w-4" />
              </Button>
            </Link>

            <ThemeToggle />

            <div className="hidden sm:flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-primary">
              {profile?.full_name?.slice(0, 2).toUpperCase() || "VS"}
            </div>
          </div>
        </header>

        {/* Content + Optional Contextual AI Panel */}
        <div className="flex flex-1 min-w-0">
          <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
            <SilkPageEnter routeKey={pathname}>{children}</SilkPageEnter>
          </main>

          <AnimatePresence>
            {aiOpen && (
              <motion.aside
                initial={{ transform: reduceMotion ? "translateX(0)" : "translateX(24px)", opacity: 0 }}
                animate={{ transform: "translateX(0)", opacity: 1 }}
                exit={{ transform: reduceMotion ? "translateX(0)" : "translateX(24px)", opacity: 0 }}
                transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                className="hidden md:flex w-80 flex-col border-l border-border bg-surface p-4"
              >
                <div className="flex items-center justify-between pb-3 border-b border-border">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <span>Contextual AI</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setAiOpen(false)}
                    aria-label="Close AI panel"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex-1 py-4 text-sm text-muted-foreground space-y-3">
                  <p>
                    Ask VSP AI to summarize your active workspace notes, generate flashcards, or plan your week.
                  </p>
                  <Link href="/ai" className="block">
                    <Button className="w-full" size="sm">
                      Open Full AI Workspace
                    </Button>
                  </Link>
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </div>
      </div>

      <CommandPalette open={cmdOpen} onOpenChange={setCmdOpen} />
    </div>
  );
}

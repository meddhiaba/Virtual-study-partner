import type { ReactNode } from "react";
import { AppShell } from "@/components/layouts/app-shell";
import { getCurrentProfile, getUserWorkspaces } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <AppShell profile={null} workspaces={[]}>
        <div className="mb-4 rounded-lg border border-warning/40 bg-warning/10 px-4 py-2.5 text-xs text-foreground">
          Supabase environment variables are not configured. Copy{" "}
          <code className="font-mono">.env.example</code> to{" "}
          <code className="font-mono">.env.local</code> to enable live authentication and
          database persistence.
        </div>
        {children}
      </AppShell>
    );
  }

  const [profile, workspaces] = await Promise.all([
    getCurrentProfile(),
    getUserWorkspaces(),
  ]);

  return (
    <AppShell profile={profile} workspaces={workspaces}>
      {children}
    </AppShell>
  );
}

import type { ReactNode } from "react";
import { AppShell } from "@/components/layouts/app-shell";
import { getCurrentProfile, getUserWorkspaces } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export default async function AuthenticatedAppLayout({
  children,
}: {
  children: ReactNode;
}) {
  const configured = isSupabaseConfigured();

  if (!configured) {
    return (
      <AppShell profile={null} workspaces={[]} localMode>
        {children}
      </AppShell>
    );
  }

  const [profile, workspaces] = await Promise.all([
    getCurrentProfile(),
    getUserWorkspaces(),
  ]);

  return (
    <AppShell profile={profile} workspaces={workspaces} localMode={false}>
      {children}
    </AppShell>
  );
}

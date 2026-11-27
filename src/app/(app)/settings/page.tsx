import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { getCurrentProfile } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

export default async function SettingsPage() {
  const profile = isSupabaseConfigured() ? await getCurrentProfile() : null;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, theme, persona, and enabled workspace modules.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Switch between Light, Dark, and System themes.</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between">
          <span className="text-sm">Theme preference</span>
          <ThemeToggle />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Workflow Persona &amp; Modules</CardTitle>
          <CardDescription>
            Current persona: <strong className="capitalize">{profile?.persona ?? "student"}</strong>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Link href="/onboarding">
            <Button variant="outline" size="sm">
              Reconfigure Onboarding &amp; Modules
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}

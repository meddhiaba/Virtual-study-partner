import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Profile, Workspace, WorkspaceRole } from "@/types/database";

export async function requireAuth() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return { supabase, user };
}

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (data as Profile | null) ?? null;
}

export async function getUserWorkspaces(): Promise<
  Array<Workspace & { role: WorkspaceRole }>
> {
  const { supabase, user } = await requireAuth();
  const { data, error } = await supabase
    .from("workspace_members")
    .select("role, workspaces(*)")
    .eq("user_id", user.id);

  if (error || !data) return [];

  return data
    .filter((row) => row.workspaces !== null)
    .map((row) => ({
      ...(row.workspaces as unknown as Workspace),
      role: row.role as WorkspaceRole,
    }));
}

export async function requireWorkspaceRole(
  workspaceId: string,
  allowedRoles: WorkspaceRole[]
): Promise<{ userId: string; role: WorkspaceRole }> {
  const { supabase, user } = await requireAuth();
  const { data, error } = await supabase
    .from("workspace_members")
    .select("role")
    .eq("workspace_id", workspaceId)
    .eq("user_id", user.id)
    .single();

  if (error || !data || !allowedRoles.includes(data.role as WorkspaceRole)) {
    throw new Error("Forbidden: insufficient workspace permissions.");
  }

  return { userId: user.id, role: data.role as WorkspaceRole };
}

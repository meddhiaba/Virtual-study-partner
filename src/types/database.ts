export type WorkspaceType = "personal" | "team";
export type WorkspaceRole = "owner" | "admin" | "member" | "viewer";
export type UsagePersona =
  | "student"
  | "professional"
  | "personal"
  | "independent_learner"
  | "team";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  persona: UsagePersona;
  timezone: string;
  theme_preference: "light" | "dark" | "system";
  enabled_modules: string[];
  onboarding_completed: boolean;
  xp_total: number;
  level: number;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  type: WorkspaceType;
  owner_id: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  joined_at: string;
}

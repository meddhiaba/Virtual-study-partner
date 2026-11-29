import { z } from "zod";

export const WorkspaceBlueprintSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(120),
  persona: z.enum(["student", "professional", "personal", "learner", "team"]),
  modules: z.array(z.string()).min(1),
  projects: z.array(z.object({ title: z.string(), tasks: z.array(z.string()) })),
  courses: z.array(z.object({ title: z.string(), chapters: z.array(z.string()) })),
  goals: z.array(z.object({ title: z.string(), target: z.string() })),
  habits: z.array(z.object({ title: z.string(), cadence: z.enum(["daily", "weekly"]) })),
});

export type WorkspaceBlueprint = z.infer<typeof WorkspaceBlueprintSchema>;

const FORBIDDEN_CODE_PATTERN = /(<script|eval\(|Function\(|require\(|import\s+['"]|child_process)/i;

/**
 * Translates a natural-language workspace request into a validated JSON
 * blueprint (never executable code), supporting preview, diff, and undo.
 */
export function generateWorkspaceBlueprint(prompt: string): WorkspaceBlueprint {
  const trimmed = prompt.trim();
  if (!trimmed) {
    throw new Error("Workspace prompt cannot be empty.");
  }
  if (FORBIDDEN_CODE_PATTERN.test(trimmed)) {
    throw new Error("Executable code or script injection is not permitted in workspace blueprints.");
  }

  const lower = trimmed.toLowerCase();
  const persona: WorkspaceBlueprint["persona"] = /\bteam\b/.test(lower)
    ? "team"
    : /\b(work|freelance|client)\b/.test(lower)
      ? "professional"
      : "student";

  const candidate: WorkspaceBlueprint = {
    id: `bp-${Date.now()}`,
    name: trimmed.slice(0, 60),
    persona,
    modules: ["dashboard", "tasks", "calendar", "notes", "flashcards", "knowledge", "adaptive"],
    projects: [
      {
        title: `${trimmed.slice(0, 32)} — Action Plan`,
        tasks: ["Set weekly milestones", "Organize core study sources", "Schedule first focus block"],
      },
    ],
    courses: [
      {
        title: `${trimmed.slice(0, 32)} Foundations`,
        chapters: ["Module 1: Core Concepts", "Module 2: Practice & Review"],
      },
    ],
    goals: [{ title: `Complete ${trimmed.slice(0, 32)}`, target: "80% mastery" }],
    habits: [{ title: "Daily 25m focus & flashcard review", cadence: "daily" }],
  };

  return WorkspaceBlueprintSchema.parse(candidate);
}

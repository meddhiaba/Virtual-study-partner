"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireWorkspaceRole } from "@/lib/auth/session";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { calculateGoalProgress } from "@/lib/productivity/calculations";

const createTaskSchema = z.object({
  workspaceId: z.string().uuid(),
  title: z.string().min(1).max(240),
  description: z.string().max(4000).optional().default(""),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  status: z.enum(["todo", "in_progress", "review", "done"]).default("todo"),
  dueAt: z.string().nullable().optional(),
  projectId: z.string().uuid().nullable().optional(),
  goalId: z.string().uuid().nullable().optional(),
});

const updateTaskStatusSchema = z.object({
  workspaceId: z.string().uuid(),
  taskId: z.string().uuid(),
  status: z.enum(["todo", "in_progress", "review", "done"]),
});

const createEventSchema = z.object({
  workspaceId: z.string().uuid(),
  title: z.string().min(1).max(200),
  startsAt: z.string(),
  endsAt: z.string(),
  allDay: z.boolean().default(false),
  timezone: z.string().default("UTC"),
});

const createHabitSchema = z.object({
  workspaceId: z.string().uuid(),
  title: z.string().min(1).max(120),
  frequency: z.enum(["daily", "weekdays", "weekly"]).default("daily"),
});

const createGoalSchema = z.object({
  workspaceId: z.string().uuid(),
  title: z.string().min(1).max(200),
  category: z.enum(["personal", "academic", "professional"]).default("academic"),
  targetDate: z.string().nullable().optional(),
});

export async function createTaskAction(input: z.infer<typeof createTaskSchema>) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const parsed = createTaskSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid task." };

  const { userId } = await requireWorkspaceRole(parsed.data.workspaceId, [
    "owner",
    "admin",
    "member",
  ]);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("tasks")
    .insert({
      workspace_id: parsed.data.workspaceId,
      created_by: userId,
      title: parsed.data.title,
      description: parsed.data.description,
      priority: parsed.data.priority,
      status: parsed.data.status,
      due_at: parsed.data.dueAt ?? null,
      project_id: parsed.data.projectId ?? null,
      goal_id: parsed.data.goalId ?? null,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { data };
}

export async function updateTaskStatusAction(
  input: z.infer<typeof updateTaskStatusSchema>
) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const parsed = updateTaskStatusSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid status update." };

  await requireWorkspaceRole(parsed.data.workspaceId, ["owner", "admin", "member"]);
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("tasks")
    .update({
      status: parsed.data.status,
      completed_at: parsed.data.status === "done" ? new Date().toISOString() : null,
    })
    .eq("id", parsed.data.taskId)
    .eq("workspace_id", parsed.data.workspaceId);

  if (error) return { error: error.message };
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createCalendarEventAction(
  input: z.infer<typeof createEventSchema>
) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const parsed = createEventSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid calendar event." };

  const { userId } = await requireWorkspaceRole(parsed.data.workspaceId, [
    "owner",
    "admin",
    "member",
  ]);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("calendar_events")
    .insert({
      workspace_id: parsed.data.workspaceId,
      created_by: userId,
      title: parsed.data.title,
      starts_at: parsed.data.startsAt,
      ends_at: parsed.data.endsAt,
      all_day: parsed.data.allDay,
      timezone: parsed.data.timezone,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/calendar");
  revalidatePath("/dashboard");
  return { data };
}

export async function createHabitAction(input: z.infer<typeof createHabitSchema>) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const parsed = createHabitSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid habit." };

  const { userId } = await requireWorkspaceRole(parsed.data.workspaceId, [
    "owner",
    "admin",
    "member",
  ]);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("habits")
    .insert({
      workspace_id: parsed.data.workspaceId,
      user_id: userId,
      title: parsed.data.title,
      frequency: parsed.data.frequency,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { data };
}

export async function toggleHabitLogAction(
  workspaceId: string,
  habitId: string,
  logDate: string
) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const { userId } = await requireWorkspaceRole(workspaceId, [
    "owner",
    "admin",
    "member",
  ]);
  const supabase = await createSupabaseServerClient();

  const { data: existing } = await supabase
    .from("habit_logs")
    .select("id")
    .eq("habit_id", habitId)
    .eq("log_date", logDate)
    .maybeSingle();

  if (existing) {
    await supabase.from("habit_logs").delete().eq("id", existing.id);
  } else {
    await supabase.from("habit_logs").insert({
      habit_id: habitId,
      workspace_id: workspaceId,
      user_id: userId,
      log_date: logDate,
      completed: true,
    });
  }

  revalidatePath("/habits");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function createGoalAction(input: z.infer<typeof createGoalSchema>) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  const parsed = createGoalSchema.safeParse(input);
  if (!parsed.success) return { error: "Invalid goal." };

  const { userId } = await requireWorkspaceRole(parsed.data.workspaceId, [
    "owner",
    "admin",
    "member",
  ]);
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("goals")
    .insert({
      workspace_id: parsed.data.workspaceId,
      created_by: userId,
      title: parsed.data.title,
      category: parsed.data.category,
      target_date: parsed.data.targetDate ?? null,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { data };
}

export async function toggleMilestoneAction(
  workspaceId: string,
  goalId: string,
  milestoneId: string,
  completed: boolean
) {
  if (!isSupabaseConfigured()) return { error: "Supabase not configured." };
  await requireWorkspaceRole(workspaceId, ["owner", "admin", "member"]);
  const supabase = await createSupabaseServerClient();

  await supabase
    .from("goal_milestones")
    .update({ completed })
    .eq("id", milestoneId)
    .eq("workspace_id", workspaceId);

  const { data: milestones } = await supabase
    .from("goal_milestones")
    .select("completed")
    .eq("goal_id", goalId)
    .eq("workspace_id", workspaceId);

  const progress = calculateGoalProgress(milestones ?? []);
  await supabase
    .from("goals")
    .update({ progress, status: progress === 100 ? "completed" : "active" })
    .eq("id", goalId)
    .eq("workspace_id", workspaceId);

  revalidatePath("/goals");
  revalidatePath("/dashboard");
  return { progress };
}

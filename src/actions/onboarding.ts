"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAuth } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/env";

const onboardingSchema = z.object({
  persona: z.enum([
    "student",
    "professional",
    "personal",
    "independent_learner",
    "team",
  ]),
  enabledModules: z.array(z.string()).min(1, "Select at least one module."),
});

export async function saveOnboardingAction(input: {
  persona: string;
  enabledModules: string[];
}): Promise<{ error?: string }> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not configured in this environment." };
  }

  const parsed = onboardingSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid onboarding input." };
  }

  const { supabase, user } = await requireAuth();
  const { error } = await supabase
    .from("profiles")
    .update({
      persona: parsed.data.persona,
      enabled_modules: parsed.data.enabledModules,
      onboarding_completed: true,
    })
    .eq("id", user.id);

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

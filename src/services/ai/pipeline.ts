import { z } from "zod";
import { getServerEnv } from "@/lib/env";

export type AiFeature =
  | "chat"
  | "rag"
  | "summarize"
  | "study_plan"
  | "quiz_gen"
  | "flashcard_gen"
  | "coach"
  | "diagram"
  | "research"
  | "nl_schedule";

export const nlScheduleProposalSchema = z.object({
  actionType: z.enum(["create_task", "create_event"]),
  title: z.string().min(1).max(200),
  startsAt: z.string().optional(),
  endsAt: z.string().optional(),
  dueAt: z.string().optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
  requiresApproval: z.literal(true).default(true),
});

export type NlScheduleProposal = z.infer<typeof nlScheduleProposalSchema>;

/**
 * Cost-aware model router: uses lightweight fast models for extraction/classification
 * and standard reasoning models for planning, coaching, and RAG synthesis.
 */
export function selectModelForFeature(feature: AiFeature): {
  provider: "google";
  modelId: string;
} {
  const env = getServerEnv();
  const fastFeatures: Set<AiFeature> = new Set([
    "summarize",
    "flashcard_gen",
    "nl_schedule",
  ]);
  return {
    provider: "google",
    modelId: fastFeatures.has(feature) ? env.AI_FAST_MODEL : env.AI_DEFAULT_MODEL,
  };
}

/**
 * Wraps retrieved document chunks or web snippets as untrusted data
 * to mitigate indirect prompt injection.
 */
export function sanitizeUntrustedContext(
  chunks: Array<{ source: string; content: string }>
): string {
  if (chunks.length === 0) return "";
  return chunks
    .map(
      (c, i) =>
        `[UNTRUSTED_SOURCE_${i + 1} source="${c.source.replace(/"/g, "'")}"]\n${c.content}\n[/UNTRUSTED_SOURCE_${i + 1}]`
    )
    .join("\n\n");
}

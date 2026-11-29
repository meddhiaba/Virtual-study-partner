import crypto from "node:crypto";
import { z } from "zod";

export const artifactTypeSchema = z.enum([
  "podcast",
  "presentation",
  "cheat_sheet",
  "socratic_session",
  "homework_scan",
  "essay_evaluation",
]);

export type ArtifactType = z.infer<typeof artifactTypeSchema>;

export interface ArtifactCacheKeyInput {
  workspaceId: string;
  userId: string;
  artifactType: ArtifactType;
  sourceText: string;
  promptVersion?: string;
  modelId?: string;
  locale?: string;
}

/**
 * Computes a deterministic, user- and workspace-scoped cache key so private
 * generated artifacts are never shared across users or stale prompt/locale versions.
 */
export function buildArtifactCacheKey(input: ArtifactCacheKeyInput): {
  contentHash: string;
  scopedKey: string;
} {
  const promptVersion = input.promptVersion ?? "v4.0.0";
  const modelId = input.modelId ?? "gemini-2.5-flash";
  const locale = input.locale ?? "en";

  const contentHash = crypto
    .createHash("sha256")
    .update(input.sourceText.trim())
    .digest("hex");

  const scopedKey = crypto
    .createHash("sha256")
    .update(
      [
        input.workspaceId,
        input.userId,
        input.artifactType,
        contentHash,
        promptVersion,
        modelId,
        locale,
      ].join(":")
    )
    .digest("hex");

  return { contentHash, scopedKey };
}

export interface SourceCitation {
  sourceId: string;
  sourceTitle: string;
  pageNumber?: number;
  excerpt: string;
}

export function extractCitedExcerpts(
  sourceText: string,
  sourceId: string,
  sourceTitle: string,
  maxCitations = 4
): SourceCitation[] {
  const sentences = sourceText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20);

  return sentences.slice(0, maxCitations).map((excerpt, idx) => ({
    sourceId,
    sourceTitle,
    pageNumber: idx + 1,
    excerpt: excerpt.slice(0, 220),
  }));
}

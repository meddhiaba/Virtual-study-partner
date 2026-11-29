export interface CaptureItem {
  id: string;
  workspaceId: string;
  content: string;
  tags: string[];
  createdAt: string;
}

export interface KnowledgeLink {
  id: string;
  workspaceId: string;
  sourceKind: "note" | "task" | "course" | "document" | "capture";
  sourceId: string;
  sourceTitle: string;
  targetKind: "note" | "task" | "course" | "document" | "concept";
  targetId: string;
  targetTitle: string;
  relationType: string;
  linkOrigin: "inferred" | "user_approved" | "manual";
  confidence: number;
  rationale: string;
  approvedAt?: string;
}

/**
 * Suggests editable knowledge links based on shared keywords/tags without
 * ever modifying the underlying note or document content.
 */
export function suggestKnowledgeLinks(params: {
  workspaceId: string;
  source: { id: string; kind: KnowledgeLink["sourceKind"]; title: string; text: string };
  candidates: Array<{ id: string; kind: KnowledgeLink["targetKind"]; title: string; text: string }>;
}): KnowledgeLink[] {
  const sourceWords = new Set(
    `${params.source.title} ${params.source.text}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4)
  );

  const suggestions: KnowledgeLink[] = [];
  for (const candidate of params.candidates) {
    if (candidate.id === params.source.id) continue;
    const candidateWords = `${candidate.title} ${candidate.text}`
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 4);
    const overlap = [...new Set(candidateWords.filter((w) => sourceWords.has(w)))];
    if (overlap.length > 0) {
      const confidence = Math.min(0.95, Number((0.4 + overlap.length * 0.12).toFixed(2)));
      suggestions.push({
        id: `link_${params.source.id}_${candidate.id}`,
        workspaceId: params.workspaceId,
        sourceKind: params.source.kind,
        sourceId: params.source.id,
        sourceTitle: params.source.title,
        targetKind: candidate.kind,
        targetId: candidate.id,
        targetTitle: candidate.title,
        relationType: "related_to",
        linkOrigin: "inferred",
        confidence,
        rationale: `Shared concepts: ${overlap.slice(0, 4).join(", ")}`,
      });
    }
  }
  return suggestions.sort((a, b) => b.confidence - a.confidence);
}

export function approveKnowledgeLink(link: KnowledgeLink): KnowledgeLink {
  return {
    ...link,
    linkOrigin: "user_approved",
    approvedAt: new Date().toISOString(),
  };
}

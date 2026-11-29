import { chunkDocumentText } from "@/services/ai/rag";

export interface KnowledgeCollection {
  id: string;
  workspaceId: string;
  name: string;
  description: string;
  visibility: "private" | "workspace";
  createdAt: string;
}

export interface KnowledgeSource {
  id: string;
  collectionId: string;
  workspaceId: string;
  title: string;
  sourceType: "document" | "note" | "course" | "url";
  contentHash: string;
  version: number;
  status: "pending" | "indexing" | "indexed" | "failed";
  chunks: Array<{ chunkIndex: number; sectionTitle: string; content: string }>;
  indexedAt?: string;
}

export interface RetrievalCitation {
  sourceId: string;
  collectionId: string;
  sourceTitle: string;
  sectionTitle: string;
  chunkIndex: number;
  excerpt: string;
  score: number;
}

/**
 * Computes a deterministic content fingerprint for source deduplication.
 */
export function computeContentHash(content: string): string {
  const normalized = content.trim().replace(/\s+/g, " ");
  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i += 1) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `fnv1a_${(hash >>> 0).toString(16).padStart(8, "0")}_${normalized.length}`;
}

/**
 * Ingests and chunks a source into a collection, reusing the V2 RAG chunker
 * and deduplicating by contentHash within the same collection.
 */
export function ingestKnowledgeSource(params: {
  id: string;
  collectionId: string;
  workspaceId: string;
  title: string;
  sourceType: KnowledgeSource["sourceType"];
  rawText: string;
  existingSources: KnowledgeSource[];
}): { source: KnowledgeSource; deduplicated: boolean } {
  const contentHash = computeContentHash(params.rawText);
  const duplicate = params.existingSources.find(
    (s) => s.collectionId === params.collectionId && s.contentHash === contentHash
  );
  if (duplicate) {
    return { source: duplicate, deduplicated: true };
  }

  const chunks = chunkDocumentText(params.rawText, {
    maxChars: 800,
    overlapChars: 120,
    sectionTitle: params.title,
  });

  return {
    deduplicated: false,
    source: {
      id: params.id,
      collectionId: params.collectionId,
      workspaceId: params.workspaceId,
      title: params.title,
      sourceType: params.sourceType,
      contentHash,
      version: 1,
      status: "indexed",
      chunks,
      indexedAt: new Date().toISOString(),
    },
  };
}

/**
 * Performs workspace-scoped and collection-authorized hybrid lexical retrieval.
 * Never returns chunks from unauthorized workspaces or collections.
 */
export function retrieveAuthorizedCitations(params: {
  query: string;
  workspaceId: string;
  authorizedCollectionIds: string[];
  sources: KnowledgeSource[];
  limit?: number;
}): RetrievalCitation[] {
  const tokens = params.query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((t) => t.length >= 2);
  if (tokens.length === 0) return [];

  const allowedCollections = new Set(params.authorizedCollectionIds);
  const results: RetrievalCitation[] = [];

  for (const source of params.sources) {
    if (
      source.workspaceId !== params.workspaceId ||
      !allowedCollections.has(source.collectionId) ||
      source.status !== "indexed"
    ) {
      continue;
    }

    for (const chunk of source.chunks) {
      const hay = `${source.title} ${chunk.content}`.toLowerCase();
      let hits = 0;
      for (const token of tokens) {
        if (hay.includes(token)) hits += 1;
      }
      if (hits > 0) {
        const score = Number((hits / tokens.length).toFixed(3));
        results.push({
          sourceId: source.id,
          collectionId: source.collectionId,
          sourceTitle: source.title,
          sectionTitle: chunk.sectionTitle,
          chunkIndex: chunk.chunkIndex,
          excerpt: chunk.content.slice(0, 240),
          score,
        });
      }
    }
  }

  return results
    .sort((a, b) => b.score - a.score)
    .slice(0, params.limit ?? 5);
}

/**
 * Propagates deletion of a source by removing it and returning remaining sources.
 */
export function deleteKnowledgeSourceWithPropagation(
  sources: KnowledgeSource[],
  sourceId: string,
  workspaceId: string
): KnowledgeSource[] {
  return sources.filter(
    (s) => !(s.id === sourceId && s.workspaceId === workspaceId)
  );
}

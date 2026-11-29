export interface MemoryItem {
  id: string;
  workspaceId: string;
  userId: string;
  category: "preference" | "goal" | "study_fact" | "context";
  content: string;
  status: "active" | "expired" | "deleted";
  provenance: {
    sourceType: "manual" | "conversation" | "note" | "onboarding";
    sourceId?: string;
    excerpt?: string;
  };
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

const SECRET_PATTERNS = [
  /sk-[a-zA-Z0-9]{16,}/i,
  /AIza[0-9A-Za-z\-_]{20,}/,
  /ghp_[0-9A-Za-z]{20,}/,
  /Bearer\s+[A-Za-z0-9\-._~+/]+=*/i,
  /-----BEGIN\s+(RSA|EC|OPENSSH|PRIVATE)\s+KEY-----/i,
];

/**
 * Guards against silently storing credentials or tokens in long-term AI memory.
 */
export function containsSensitiveSecret(text: string): boolean {
  return SECRET_PATTERNS.some((pattern) => pattern.test(text));
}

export function createMemoryItem(params: {
  id: string;
  workspaceId: string;
  userId: string;
  optInEnabled: boolean;
  category: MemoryItem["category"];
  content: string;
  sourceType: MemoryItem["provenance"]["sourceType"];
  sourceId?: string;
  expiresAt?: string;
}): MemoryItem {
  if (!params.optInEnabled) {
    throw new Error("Long-term memory is disabled for this workspace.");
  }
  const trimmed = params.content.trim();
  if (!trimmed) {
    throw new Error("Memory content cannot be empty.");
  }
  if (containsSensitiveSecret(trimmed)) {
    throw new Error("Memory rejected: sensitive credentials or tokens cannot be stored.");
  }
  const now = new Date().toISOString();
  return {
    id: params.id,
    workspaceId: params.workspaceId,
    userId: params.userId,
    category: params.category,
    content: trimmed,
    status: "active",
    provenance: {
      sourceType: params.sourceType,
      sourceId: params.sourceId,
    },
    expiresAt: params.expiresAt,
    createdAt: now,
    updatedAt: now,
  };
}

export function listActiveMemoriesForPrincipal(
  items: MemoryItem[],
  userId: string,
  workspaceId: string,
  now?: Date
): MemoryItem[] {
  return items.filter((item) => {
    if (item.userId !== userId || item.workspaceId !== workspaceId) return false;
    if (item.status !== "active") return false;
    if (now && item.expiresAt && new Date(item.expiresAt).getTime() <= now.getTime()) {
      return false;
    }
    return true;
  });
}

export function deleteMemoryWithPropagation(
  items: MemoryItem[],
  id: string,
  userId: string
): MemoryItem[] {
  return items.filter((item) => !(item.id === id && item.userId === userId));
}

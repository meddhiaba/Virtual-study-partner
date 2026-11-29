import * as Y from "yjs";

export interface OfflineMutation {
  clientMutationId: string;
  userId: string;
  workspaceId: string;
  entityType: "note" | "task" | "flashcard_review" | "course";
  entityId: string;
  baseVersion: number;
  payload: Record<string, unknown>;
  queuedAt: string;
}

export interface SyncReconcileResult {
  clientMutationId: string;
  status: "applied" | "duplicate_skipped" | "conflict" | "rejected_revoked";
  reason?: string;
}

export function getOfflinePartitionKey(userId: string, workspaceId: string): string {
  return `vsp_offline:${userId}:${workspaceId}`;
}

/**
 * Reconciles queued offline mutations against current server state,
 * enforcing idempotency, permission revalidation, and optimistic version checks.
 */
export function reconcileOfflineMutation(params: {
  mutation: OfflineMutation;
  alreadyAppliedIds: Set<string>;
  hasWorkspaceAccess: boolean;
  serverVersion: number;
}): SyncReconcileResult {
  if (!params.hasWorkspaceAccess) {
    return {
      clientMutationId: params.mutation.clientMutationId,
      status: "rejected_revoked",
      reason: "Workspace access was revoked while offline.",
    };
  }
  if (params.alreadyAppliedIds.has(params.mutation.clientMutationId)) {
    return {
      clientMutationId: params.mutation.clientMutationId,
      status: "duplicate_skipped",
      reason: "Mutation already applied (idempotent replay).",
    };
  }
  if (params.mutation.baseVersion < params.serverVersion) {
    return {
      clientMutationId: params.mutation.clientMutationId,
      status: "conflict",
      reason: `Stale base version ${params.mutation.baseVersion} < server ${params.serverVersion}.`,
    };
  }
  return {
    clientMutationId: params.mutation.clientMutationId,
    status: "applied",
  };
}

/**
 * Demonstrates conflict-free collaborative text merging using Yjs CRDTs
 * for offline-edited notes before authenticated sync.
 */
export function mergeCollaborativeNoteYjs(editA: string, editB: string): string {
  const docA = new Y.Doc();
  const docB = new Y.Doc();
  docA.getText("content").insert(0, editA);
  docB.getText("content").insert(0, editB);

  const stateA = Y.encodeStateAsUpdate(docA);
  const stateB = Y.encodeStateAsUpdate(docB);
  Y.applyUpdate(docA, stateB);
  Y.applyUpdate(docB, stateA);

  return docA.getText("content").toString();
}

export interface ActionApprovalRecord {
  id: string;
  runId: string;
  toolId: string;
  payload: Record<string, unknown>;
  payloadHash: string;
  status: "pending" | "approved" | "rejected" | "expired" | "executed";
  expiresAt: string;
  decidedAt?: string;
}

export function hashActionPayload(toolId: string, payload: Record<string, unknown>): string {
  const canonical = JSON.stringify({ toolId, keys: Object.keys(payload).sort(), payload });
  let hash = 2166136261;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `aph_${(hash >>> 0).toString(16).padStart(8, "0")}`;
}

export function createApprovalRequest(params: {
  id: string;
  runId: string;
  toolId: string;
  payload: Record<string, unknown>;
  ttlMinutes?: number;
  now?: Date;
}): ActionApprovalRecord {
  const now = params.now ?? new Date();
  const expires = new Date(now.getTime() + (params.ttlMinutes ?? 30) * 60_000);
  return {
    id: params.id,
    runId: params.runId,
    toolId: params.toolId,
    payload: params.payload,
    payloadHash: hashActionPayload(params.toolId, params.payload),
    status: "pending",
    expiresAt: expires.toISOString(),
  };
}

/**
 * Validates that an approval is approved, unexpired, not already executed,
 * and matches the exact payload hash (preventing approval tampering or replay).
 */
export function verifyApprovalForExecution(
  approval: ActionApprovalRecord,
  payloadToExecute: Record<string, unknown>,
  now: Date = new Date()
): { ok: true } | { ok: false; reason: string } {
  if (approval.status === "executed") {
    return { ok: false, reason: "Approval has already been executed (idempotency guard)." };
  }
  if (approval.status !== "approved") {
    return { ok: false, reason: `Approval is not in approved state (${approval.status}).` };
  }
  if (new Date(approval.expiresAt).getTime() <= now.getTime()) {
    return { ok: false, reason: "Approval has expired; re-approval required." };
  }
  const actualHash = hashActionPayload(approval.toolId, payloadToExecute);
  if (actualHash !== approval.payloadHash) {
    return { ok: false, reason: "Payload modified after approval; re-approval required." };
  }
  return { ok: true };
}

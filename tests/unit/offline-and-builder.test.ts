import { describe, expect, it } from "vitest";
import {
  getOfflinePartitionKey,
  mergeCollaborativeNoteYjs,
  reconcileOfflineMutation,
  type OfflineMutation,
} from "@/services/offline-sync/sync-engine";
import { generateWorkspaceBlueprint } from "@/services/workspace-builder/builder-service";

describe("Phase 14 — Advanced Offline Sync & Yjs CRDT", () => {
  it("partitions offline keys, handles idempotent replay, conflicts, and revoked access", () => {
    expect(getOfflinePartitionKey("u1", "ws1")).toBe("vsp_offline:u1:ws1");

    const mut: OfflineMutation = {
      clientMutationId: "m-1",
      userId: "u1",
      workspaceId: "ws1",
      entityType: "note",
      entityId: "n1",
      baseVersion: 1,
      payload: { title: "Updated offline" },
      queuedAt: "2026-11-29T12:00:00.000Z",
    };

    expect(
      reconcileOfflineMutation({
        mutation: mut,
        alreadyAppliedIds: new Set(),
        hasWorkspaceAccess: false,
        serverVersion: 1,
      }).status
    ).toBe("rejected_revoked");

    expect(
      reconcileOfflineMutation({
        mutation: mut,
        alreadyAppliedIds: new Set(["m-1"]),
        hasWorkspaceAccess: true,
        serverVersion: 1,
      }).status
    ).toBe("duplicate_skipped");

    expect(
      reconcileOfflineMutation({
        mutation: mut,
        alreadyAppliedIds: new Set(),
        hasWorkspaceAccess: true,
        serverVersion: 2,
      }).status
    ).toBe("conflict");

    expect(
      reconcileOfflineMutation({
        mutation: mut,
        alreadyAppliedIds: new Set(),
        hasWorkspaceAccess: true,
        serverVersion: 1,
      }).status
    ).toBe("applied");
  });

  it("merges concurrent Yjs note edits without data loss", () => {
    const merged = mergeCollaborativeNoteYjs("Hello ", "World");
    expect(merged).toContain("Hello");
    expect(merged).toContain("World");
  });
});

describe("Phase 14 — AI Workspace Builder", () => {
  it("generates validated blueprints and rejects executable code injection", () => {
    const bp = generateWorkspaceBlueprint("Computer science degree study workspace");
    expect(bp.persona).toBe("student");
    expect(bp.projects.length).toBeGreaterThan(0);

    expect(() =>
      generateWorkspaceBlueprint("<script>alert(1)</script>")
    ).toThrow(/not permitted/i);
  });
});

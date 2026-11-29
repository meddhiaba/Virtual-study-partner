import { describe, expect, it } from "vitest";
import {
  ingestKnowledgeSource,
  retrieveAuthorizedCitations,
  deleteKnowledgeSourceWithPropagation,
} from "@/services/knowledge-base/kb-service";
import {
  createMemoryItem,
  listActiveMemoriesForPrincipal,
  deleteMemoryWithPropagation,
} from "@/services/memory/memory-service";
import {
  suggestKnowledgeLinks,
  approveKnowledgeLink,
} from "@/services/second-brain/brain-service";
import { evaluateObjectiveMastery } from "@/services/adaptive-learning/adaptive-service";

describe("Phase 11 — Personal Knowledge Base", () => {
  it("deduplicates identical sources, isolates retrieval by workspace/collection, and propagates deletion", () => {
    const first = ingestKnowledgeSource({
      id: "s1",
      collectionId: "c1",
      workspaceId: "ws-a",
      title: "Consensus Notes",
      sourceType: "note",
      rawText: "Raft consensus uses leader election and replicated logs for fault tolerance.",
      existingSources: [],
    });
    expect(first.deduplicated).toBe(false);

    const dup = ingestKnowledgeSource({
      id: "s2",
      collectionId: "c1",
      workspaceId: "ws-a",
      title: "Consensus Notes Copy",
      sourceType: "note",
      rawText: "Raft consensus uses leader election and replicated logs for fault tolerance.",
      existingSources: [first.source],
    });
    expect(dup.deduplicated).toBe(true);

    const otherWs = ingestKnowledgeSource({
      id: "s3",
      collectionId: "c2",
      workspaceId: "ws-b",
      title: "Secret WS-B Notes",
      sourceType: "note",
      rawText: "Raft consensus secret in workspace B.",
      existingSources: [],
    });

    const citations = retrieveAuthorizedCitations({
      query: "Raft consensus",
      workspaceId: "ws-a",
      authorizedCollectionIds: ["c1"],
      sources: [first.source, otherWs.source],
    });
    expect(citations).toHaveLength(1);
    expect(citations[0].sourceId).toBe("s1");

    const afterDelete = deleteKnowledgeSourceWithPropagation([first.source], "s1", "ws-a");
    expect(afterDelete).toHaveLength(0);
  });
});

describe("Phase 11 — Long-Term AI Memory", () => {
  it("enforces opt-in, rejects secrets, filters expired items, and deletes cleanly", () => {
    expect(() =>
      createMemoryItem({
        id: "m0",
        workspaceId: "ws-a",
        userId: "u1",
        optInEnabled: false,
        category: "preference",
        content: "Morning study",
        sourceType: "manual",
      })
    ).toThrow(/disabled/i);

    expect(() =>
      createMemoryItem({
        id: "m1",
        workspaceId: "ws-a",
        userId: "u1",
        optInEnabled: true,
        category: "context",
        content: "My token is sk-1234567890abcdefghijklmnop",
        sourceType: "manual",
      })
    ).toThrow(/sensitive credentials/i);

    const valid = createMemoryItem({
      id: "m2",
      workspaceId: "ws-a",
      userId: "u1",
      optInEnabled: true,
      category: "preference",
      content: "Prefer concise bullet summaries",
      sourceType: "manual",
    });
    const expired = createMemoryItem({
      id: "m3",
      workspaceId: "ws-a",
      userId: "u1",
      optInEnabled: true,
      category: "context",
      content: "Old exam date",
      sourceType: "manual",
      expiresAt: "2020-01-01T00:00:00.000Z",
    });

    const active = listActiveMemoriesForPrincipal([valid, expired], "u1", "ws-a", new Date());
    expect(active.map((m) => m.id)).toEqual(["m2"]);

    expect(deleteMemoryWithPropagation([valid], "m2", "u1")).toHaveLength(0);
  });
});

describe("Phase 11 — AI Second Brain & Adaptive Learning", () => {
  it("distinguishes inferred vs user-approved knowledge links", () => {
    const links = suggestKnowledgeLinks({
      workspaceId: "ws-a",
      source: { id: "a", kind: "capture", title: "Thermodynamics", text: "Entropy and enthalpy in closed systems" },
      candidates: [
        { id: "b", kind: "note", title: "Physics Ch2", text: "Entropy increases in isolated systems" },
      ],
    });
    expect(links).toHaveLength(1);
    expect(links[0].linkOrigin).toBe("inferred");
    expect(approveKnowledgeLink(links[0]).linkOrigin).toBe("user_approved");
  });

  it("handles cold-start learners, reproducible mastery scores, and manual overrides", () => {
    const cold = evaluateObjectiveMastery({
      id: "o1",
      title: "New Topic",
      targetMastery: 0.8,
      quizScores: [],
      flashcardRetention: 0,
      dueCardsCount: 0,
    });
    expect(cold.score).toBe(0);
    expect(cold.recommendedAction).toBe("read_source");

    const overridden = evaluateObjectiveMastery({
      id: "o2",
      title: "Known Topic",
      targetMastery: 0.8,
      quizScores: [0.4],
      flashcardRetention: 0.5,
      dueCardsCount: 2,
      manualOverrideScore: 0.9,
      overrideReason: "Completed external certification",
    });
    expect(overridden.isManualOverride).toBe(true);
    expect(overridden.score).toBe(0.9);
    expect(overridden.recommendedAction).toBe("advance_topic");
  });
});

import { describe, expect, it } from "vitest";
import {
  proposeConstraintAwareSchedule,
  mapQuadrantToPriority,
} from "@/services/scheduler/constraint-scheduler";
import {
  buildBidirectionalNoteGraph,
  deduplicateReferences,
  exportReferencesToBibtex,
  validatePortableImport,
} from "@/services/research/knowledge-research-service";

describe("Phase 17 — Intelligent Planner, Knowledge & Research (E15, E22-E25)", () => {
  it("schedules tasks around pinned events and reports unschedulable workloads (E15)", () => {
    const res = proposeConstraintAwareSchedule({
      tasks: [
        { id: "t1", title: "Short Revision", durationHours: 2, priorityWeight: 10 },
        { id: "t2", title: "Impossible 20h Block", durationHours: 20, priorityWeight: 5 },
      ],
      existingEvents: [
        { id: "e1", title: "Pinned Class", startHour: 8, endHour: 10, pinned: true },
      ],
      sleepEndHour: 8,
      sleepStartHour: 22,
    });
    expect(res.preservedPinnedCount).toBe(1);
    expect(res.proposedSlots[0].startHour).toBe(10);
    expect(res.unschedulableTaskIds).toContain("t2");
    expect(mapQuadrantToPriority("q1_do")).toBe("urgent");
  });

  it("builds bidirectional note links without leaking unauthorized private titles (E22)", () => {
    const graph = buildBidirectionalNoteGraph([
      { id: "n1", title: "Public Note", content: "Links to [[Secret Note]] and [[Target]]", isAuthorized: true },
      { id: "n2", title: "Target", content: "Back to [[Public Note]]", isAuthorized: true },
      { id: "n3", title: "Secret Note", content: "Private", isAuthorized: false },
    ]);
    expect(graph.backlinksByNoteId.n2[0].sourceTitle).toBe("Public Note");
    expect(graph.forwardLinks.find((l) => l.label === "Secret Note")?.broken).toBe(true);
  });

  it("deduplicates verified references, rejects unverified ones, and validates portable import (E24, E25)", () => {
    const { verified, rejectedCount } = deduplicateReferences([
      {
        id: "1",
        doi: "10.1000/xyz",
        title: "Paper A",
        authors: ["Alice Smith"],
        year: 2024,
        venue: "Journal",
        accessStatus: "open_access",
      },
      {
        id: "2",
        doi: "10.1000/xyz",
        title: "Paper A Duplicate",
        authors: ["Alice Smith"],
        year: 2024,
        venue: "Journal",
        accessStatus: "open_access",
      },
      {
        id: "3",
        title: "Fabricated Paper Without Identifier",
        authors: ["Unknown"],
        year: 2025,
        venue: "Fake",
        accessStatus: "abstract_only",
      },
    ]);
    expect(verified).toHaveLength(1);
    expect(rejectedCount).toBe(1);
    expect(exportReferencesToBibtex(verified)).toContain("10.1000/xyz");

    const ok = validatePortableImport(
      JSON.stringify({
        schemaVersion: "vsp-4.0",
        exportedAt: "2026-11-29T00:00:00Z",
        notes: [],
        tasks: [],
        flashcards: [],
      })
    );
    expect(ok.valid).toBe(true);
    expect(validatePortableImport("{bad").valid).toBe(false);
  });
});

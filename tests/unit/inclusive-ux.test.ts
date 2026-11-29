import { describe, expect, it } from "vitest";
import {
  LOCALE_MESSAGES,
  getLocaleDirection,
  formatLocaleNumber,
  formatLocaleDate,
  getTutorStyleConfig,
} from "@/lib/i18n/messages";
import { generatePresentationDraft } from "@/services/learning-studio/studio-engines";
import { submitTimedExam, computeTopicMastery } from "@/services/academics/exam-engine";
import { proposeConstraintAwareSchedule } from "@/services/scheduler/constraint-scheduler";

describe("Phase 19 — Inclusive UX & Closed-Loop Benchmark (E26, E27)", () => {
  it("provides EN/FR/AR translations, RTL directionality, and Tunisian Arabic tutor config (E26)", () => {
    expect(LOCALE_MESSAGES.en.navStudio).toBe("Learning Studio");
    expect(LOCALE_MESSAGES.fr.navStudio).toBe("Studio d'apprentissage");
    expect(LOCALE_MESSAGES.ar.navStudio).toBe("استوديو التعلم");

    expect(getLocaleDirection("ar")).toBe("rtl");
    expect(getLocaleDirection("en")).toBe("ltr");
    expect(getLocaleDirection("fr")).toBe("ltr");

    expect(formatLocaleNumber(1234.5, "en")).toContain("1");
    expect(formatLocaleDate(new Date("2026-11-29T12:00:00Z"), "fr").length).toBeGreaterThan(3);

    const tunisian = getTutorStyleConfig("ar", "tunisian_ar");
    expect(tunisian.instruction).toContain("Tunisian Arabic");
    expect(tunisian.accuracyDisclaimer).toContain("best-effort");
  });

  it("executes the full closed-loop V4 learning scenario end-to-end", () => {
    // 1. Capture -> Learning Studio artifact
    const deck = generatePresentationDraft(
      "Memory Science",
      "doc-1",
      "Guide.pdf",
      "Spaced repetition strengthens recall. FSRS models stability and difficulty."
    );
    expect(deck.slides.length).toBeGreaterThanOrEqual(2);

    // 2. Assess -> Timed exam
    const { nextSession } = submitTimedExam(
      {
        sessionId: "loop-1",
        title: "Loop Quiz",
        startedAtMs: 1000,
        expiresAtMs: 60000,
        answers: { q1: 1 },
        submitted: false,
        score: null,
        maxScore: 1,
        mistakeCategories: {},
      },
      [
        {
          id: "q1",
          prompt: "What models stability?",
          options: ["FSRS", "FIFO"],
          correctIndex: 0,
          topic: "Memory Science",
          mistakeCategory: "concept",
        },
      ],
      2000
    );
    expect(nextSession.score).toBe(0);

    // 3. Analyze -> Topic mastery
    const mastery = computeTopicMastery([
      { topicName: "Memory Science", correctCount: 1, totalCount: 4 },
    ]);
    expect(mastery[0].status).toBe("weak");

    // 4. Adapt -> Constraint-aware schedule proposal
    const proposal = proposeConstraintAwareSchedule({
      tasks: [{ id: "rev-1", title: "Review Memory Science", durationHours: 1, priorityWeight: 10 }],
      existingEvents: [{ id: "pin-1", title: "Pinned Lab", startHour: 9, endHour: 11, pinned: true }],
    });
    expect(proposal.proposedSlots[0].startHour).toBe(8);
  });
});

import { describe, expect, it } from "vitest";
import {
  calculateWeightedGrades,
  previewTimetableImport,
} from "@/services/academics/grade-calculator";
import {
  submitTimedExam,
  computeTopicMastery,
  type ExamQuestion,
  type ExamSessionState,
} from "@/services/academics/exam-engine";

describe("Phase 16 — Academic Center & Exam Intelligence (E09-E14)", () => {
  it("calculates weighted grades with missing grades, retakes, and /4 conversion (E10)", () => {
    const res = calculateWeightedGrades(
      [
        { id: "1", courseKey: "math", title: "Math", score: 10, maxScore: 20, coefficient: 2 },
        { id: "2", courseKey: "math", title: "Math Retake", score: 16, maxScore: 20, coefficient: 2, isRetake: true },
        { id: "3", courseKey: "cs", title: "CS", score: 18, maxScore: 20, coefficient: 3 },
        { id: "4", courseKey: "phys", title: "Physics (Pending)", score: null, maxScore: 20, coefficient: 1 },
      ],
      20,
      "replace_if_higher"
    );
    // (16*2 + 18*3) / (2+3) = 86 / 5 = 17.2
    expect(res.weightedAverage).toBe(17.2);
    expect(res.gpaOn4).toBe(3.44);
    expect(res.missingCount).toBe(1);
    expect(res.formulaSteps).toHaveLength(2);
  });

  it("previews timetable imports with deduplication, ambiguity, and conflict flags (E11)", () => {
    const entries = previewTimetableImport(
      [
        "Monday | 09:00-10:30 | Algorithms | B204",
        "Monday | 09:00-10:30 | Algorithms | B204",
        "TBD | 11:00-12:00 | Linear Algebra | Room TBD",
      ],
      [{ day: "Monday", startTime: "09:00", title: "Existing Block" }]
    );
    expect(entries).toHaveLength(2);
    expect(entries[0].conflictWith).toBe("Existing Block");
    expect(entries[1].ambiguous).toBe(true);
  });

  it("scores timed exams idempotently and tracks topic mastery with manual override (E12, E14)", () => {
    const questions: ExamQuestion[] = [
      { id: "q1", prompt: "Q1", options: ["A", "B"], correctIndex: 0, topic: "T1", mistakeCategory: "concept" },
      { id: "q2", prompt: "Q2", options: ["A", "B"], correctIndex: 1, topic: "T1", mistakeCategory: "recall" },
    ];
    const session: ExamSessionState = {
      sessionId: "s1",
      title: "Mock",
      startedAtMs: 1000,
      expiresAtMs: 60000,
      answers: { q1: 0, q2: 0 },
      submitted: false,
      score: null,
      maxScore: 2,
      mistakeCategories: {},
    };

    const first = submitTimedExam(session, questions, 5000);
    expect(first.alreadySubmitted).toBe(false);
    expect(first.nextSession.score).toBe(1);
    expect(first.nextSession.mistakeCategories.recall).toBe(1);

    const second = submitTimedExam(first.nextSession, questions, 6000);
    expect(second.alreadySubmitted).toBe(true);

    const mastery = computeTopicMastery([
      { topicName: "New Topic", correctCount: 1, totalCount: 1 },
      { topicName: "Weak Topic", correctCount: 1, totalCount: 4 },
      { topicName: "Overridden", correctCount: 1, totalCount: 4, manualOverride: 0.9 },
    ]);
    expect(mastery.find((m) => m.topicName === "New Topic")?.status).toBe("insufficient_evidence");
    expect(mastery.find((m) => m.topicName === "Weak Topic")?.status).toBe("weak");
    expect(mastery.find((m) => m.topicName === "Overridden")?.status).toBe("proficient");
  });
});

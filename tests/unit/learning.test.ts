import { describe, expect, it } from "vitest";
import {
  createInitialFsrsState,
  scheduleFlashcardReview,
} from "@/lib/learning/fsrs";
import { gradeQuizAttempt } from "@/lib/learning/quiz-scoring";

describe("Learning & Spaced Repetition Domain", () => {
  it("schedules FSRS flashcard reviews forward on Good/Easy ratings", () => {
    const now = new Date("2026-11-28T10:00:00Z");
    const initial = createInitialFsrsState(now);
    expect(initial.reps).toBe(0);

    const afterGood = scheduleFlashcardReview(initial, 3, now);
    expect(afterGood.reps).toBe(1);
    expect(afterGood.due.getTime()).toBeGreaterThan(now.getTime());

    const afterAgain = scheduleFlashcardReview(afterGood, 1, now);
    expect(afterAgain.lapses).toBeGreaterThanOrEqual(0);
  });

  it("grades MCQ, true/false, and short-answer quizzes deterministically", () => {
    const result = gradeQuizAttempt(
      [
        { id: "q1", question_type: "mcq", correct_answer: "O(log n)" },
        { id: "q2", question_type: "true_false", correct_answer: "true" },
        { id: "q3", question_type: "short_answer", correct_answer: "Postgres" },
      ],
      {
        q1: "o(log n)",
        q2: "true",
        q3: "MongoDB",
      }
    );

    expect(result.correctCount).toBe(2);
    expect(result.totalCount).toBe(3);
    expect(result.score).toBe(67);
    expect(result.perQuestion).toEqual({ q1: true, q2: true, q3: false });
  });
});

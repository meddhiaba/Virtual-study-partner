export interface LearningObjectiveInput {
  id: string;
  title: string;
  targetMastery: number;
  quizScores: number[]; // 0..1
  flashcardRetention: number; // 0..1
  dueCardsCount: number;
  confidenceRating?: number; // 1..5
  manualOverrideScore?: number; // 0..1
  overrideReason?: string;
}

export interface MasteryEstimateResult {
  objectiveId: string;
  score: number;
  isManualOverride: boolean;
  basisSummary: string;
  disclaimer: string;
  recommendedAction: "review_flashcards" | "remedial_quiz" | "read_source" | "advance_topic";
  recommendationRationale: string;
}

const HEURISTIC_DISCLAIMER =
  "Transparent study heuristic based on your recent quizzes, FSRS reviews, and self-confidence—not a formal academic grade.";

/**
 * Computes a reproducible, explainable mastery estimate and adaptive study
 * recommendation, supporting cold-start learners and manual overrides.
 */
export function evaluateObjectiveMastery(
  input: LearningObjectiveInput
): MasteryEstimateResult {
  if (typeof input.manualOverrideScore === "number") {
    const clamped = Math.max(0, Math.min(1, Number(input.manualOverrideScore.toFixed(3))));
    return {
      objectiveId: input.id,
      score: clamped,
      isManualOverride: true,
      basisSummary: `Manual override (${Math.round(clamped * 100)}%): ${input.overrideReason ?? "Learner adjusted"}`,
      disclaimer: HEURISTIC_DISCLAIMER,
      recommendedAction: clamped < input.targetMastery ? "remedial_quiz" : "advance_topic",
      recommendationRationale:
        clamped < input.targetMastery
          ? "Manual mastery is below your target; a targeted quiz is recommended."
          : "Manual mastery meets your target; ready to advance.",
    };
  }

  const hasQuizzes = input.quizScores.length > 0;
  const quizAvg = hasQuizzes
    ? input.quizScores.reduce((a, b) => a + b, 0) / input.quizScores.length
    : 0;
  const confidenceNorm =
    typeof input.confidenceRating === "number"
      ? (Math.max(1, Math.min(5, input.confidenceRating)) - 1) / 4
      : 0.5;

  // Cold-start new learner handling
  if (!hasQuizzes && input.flashcardRetention === 0 && input.dueCardsCount === 0) {
    return {
      objectiveId: input.id,
      score: 0,
      isManualOverride: false,
      basisSummary: "New objective with no recorded quiz or flashcard reviews yet.",
      disclaimer: HEURISTIC_DISCLAIMER,
      recommendedAction: "read_source",
      recommendationRationale: "Start by reviewing your course notes or knowledge base sources.",
    };
  }

  const weighted =
    (hasQuizzes ? quizAvg * 0.5 : input.flashcardRetention * 0.5) +
    input.flashcardRetention * 0.35 +
    confidenceNorm * 0.15;
  const score = Math.max(0, Math.min(1, Number(weighted.toFixed(3))));

  let recommendedAction: MasteryEstimateResult["recommendedAction"] = "advance_topic";
  let recommendationRationale = "Mastery meets target threshold; continue to the next topic.";

  if (input.dueCardsCount >= 5) {
    recommendedAction = "review_flashcards";
    recommendationRationale = `${input.dueCardsCount} FSRS flashcards are currently due for spaced repetition.`;
  } else if (score < 0.55) {
    recommendedAction = "remedial_quiz";
    recommendationRationale = "Mastery heuristic is below 55%; practice with a short remedial quiz.";
  } else if (score < input.targetMastery) {
    recommendedAction = "review_flashcards";
    recommendationRationale = "Close to target mastery; reinforce weak concepts with spaced repetition.";
  }

  return {
    objectiveId: input.id,
    score,
    isManualOverride: false,
    basisSummary: `Quiz avg ${Math.round(quizAvg * 100)}%, FSRS retention ${Math.round(
      input.flashcardRetention * 100
    )}%, confidence ${input.confidenceRating ?? 3}/5.`,
    disclaimer: HEURISTIC_DISCLAIMER,
    recommendedAction,
    recommendationRationale,
  };
}

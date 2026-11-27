export interface QuizQuestionInput {
  id: string;
  question_type: "mcq" | "true_false" | "short_answer";
  correct_answer: string;
}

export interface QuizGradeResult {
  score: number;
  correctCount: number;
  totalCount: number;
  perQuestion: Record<string, boolean>;
}

export function gradeQuizAttempt(
  questions: QuizQuestionInput[],
  userAnswers: Record<string, string>
): QuizGradeResult {
  if (questions.length === 0) {
    return { score: 0, correctCount: 0, totalCount: 0, perQuestion: {} };
  }

  let correctCount = 0;
  const perQuestion: Record<string, boolean> = {};

  for (const q of questions) {
    const submitted = (userAnswers[q.id] ?? "").trim().toLowerCase();
    const expected = q.correct_answer.trim().toLowerCase();
    const isCorrect = submitted.length > 0 && submitted === expected;
    perQuestion[q.id] = isCorrect;
    if (isCorrect) correctCount += 1;
  }

  const score = Math.round((correctCount / questions.length) * 100);
  return {
    score,
    correctCount,
    totalCount: questions.length,
    perQuestion,
  };
}

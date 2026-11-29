export interface ExamQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  topic: string;
  mistakeCategory: string;
}

export interface ExamSessionState {
  sessionId: string;
  title: string;
  startedAtMs: number;
  expiresAtMs: number;
  answers: Record<string, number>;
  submitted: boolean;
  score: number | null;
  maxScore: number;
  mistakeCategories: Record<string, number>;
}

export function computeRemainingSeconds(
  expiresAtMs: number,
  nowMs = Date.now()
): number {
  return Math.max(0, Math.floor((expiresAtMs - nowMs) / 1000));
}

/**
 * Deterministic, idempotent exam submission scorer (E12).
 * Calling submit on an already-submitted session returns the existing state without
 * re-scoring or duplicating learner history updates.
 */
export function submitTimedExam(
  session: ExamSessionState,
  questions: ExamQuestion[],
  nowMs = Date.now()
): { nextSession: ExamSessionState; alreadySubmitted: boolean } {
  if (session.submitted) {
    return { nextSession: session, alreadySubmitted: true };
  }

  let score = 0;
  const mistakeCategories: Record<string, number> = {};

  for (const q of questions) {
    const chosen = session.answers[q.id];
    if (chosen === q.correctIndex) {
      score += 1;
    } else {
      mistakeCategories[q.mistakeCategory] =
        (mistakeCategories[q.mistakeCategory] ?? 0) + 1;
    }
  }

  const timedOut = nowMs > session.expiresAtMs;
  return {
    alreadySubmitted: false,
    nextSession: {
      ...session,
      submitted: true,
      score,
      maxScore: questions.length,
      mistakeCategories: timedOut
        ? { ...mistakeCategories, timeout_flag: 1 }
        : mistakeCategories,
    },
  };
}

export interface TopicMasterySummary {
  topicName: string;
  correctCount: number;
  totalCount: number;
  estimatedMastery: number | null;
  status: "insufficient_evidence" | "weak" | "developing" | "proficient";
  manualOverride?: number;
}

export function computeTopicMastery(
  evidence: Array<{
    topicName: string;
    correctCount: number;
    totalCount: number;
    manualOverride?: number;
  }>
): TopicMasterySummary[] {
  return evidence
    .map((item) => {
      if (item.manualOverride !== undefined) {
        const score = Math.max(0, Math.min(1, item.manualOverride));
        return {
          topicName: item.topicName,
          correctCount: item.correctCount,
          totalCount: item.totalCount,
          estimatedMastery: score,
          manualOverride: score,
          status:
            score < 0.5 ? "weak" : score < 0.8 ? "developing" : "proficient",
        } satisfies TopicMasterySummary;
      }

      if (item.totalCount < 3) {
        return {
          topicName: item.topicName,
          correctCount: item.correctCount,
          totalCount: item.totalCount,
          estimatedMastery: null,
          status: "insufficient_evidence",
        } satisfies TopicMasterySummary;
      }

      const ratio = Math.round((item.correctCount / item.totalCount) * 100) / 100;
      return {
        topicName: item.topicName,
        correctCount: item.correctCount,
        totalCount: item.totalCount,
        estimatedMastery: ratio,
        status: ratio < 0.5 ? "weak" : ratio < 0.8 ? "developing" : "proficient",
      } satisfies TopicMasterySummary;
    })
    .sort((a, b) => (a.estimatedMastery ?? -1) - (b.estimatedMastery ?? -1));
}

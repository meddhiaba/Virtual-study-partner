/* -------------------------------------------------------------------------- */
/* E16 — Virtual Focus Rooms                                                  */
/* -------------------------------------------------------------------------- */

export interface FocusRoomState {
  roomId: string;
  title: string;
  quietMode: boolean;
  cameraForced: false;
  durationSeconds: number;
  startedAtMs: number | null;
}

export function computeSyncedRoomRemaining(
  room: FocusRoomState,
  nowMs: number
): number {
  if (!room.startedAtMs) return room.durationSeconds;
  const elapsed = Math.max(0, Math.floor((nowMs - room.startedAtMs) / 1000));
  return Math.max(0, room.durationSeconds - elapsed);
}

/* -------------------------------------------------------------------------- */
/* E17 — Accountability Partners                                              */
/* -------------------------------------------------------------------------- */

export interface AccountabilityPartnership {
  id: string;
  requesterId: string;
  partnerId: string;
  status: "pending" | "active" | "revoked" | "blocked";
  commitment: string;
}

export function canViewPartnerCommitment(
  link: AccountabilityPartnership,
  viewerId: string
): boolean {
  if (link.status !== "active") return false;
  return link.requesterId === viewerId || link.partnerId === viewerId;
}

/* -------------------------------------------------------------------------- */
/* E18 — Multiplayer Quizzes (Idempotent Server-Authoritative Scoring)        */
/* -------------------------------------------------------------------------- */

export interface LiveQuizState {
  joinCode: string;
  scores: Record<string, number>;
  submittedKeys: Set<string>;
}

export function submitLiveQuizAnswer(
  state: LiveQuizState,
  params: { userId: string; questionId: string; isCorrect: boolean }
): { accepted: boolean; score: number } {
  const key = `${params.userId}:${params.questionId}`;
  if (state.submittedKeys.has(key)) {
    return { accepted: false, score: state.scores[params.userId] ?? 0 };
  }
  state.submittedKeys.add(key);
  const nextScore =
    (state.scores[params.userId] ?? 0) + (params.isCorrect ? 10 : 0);
  state.scores[params.userId] = nextScore;
  return { accepted: true, score: nextScore };
}

/* -------------------------------------------------------------------------- */
/* E19 — Public Flashcard Library                                             */
/* -------------------------------------------------------------------------- */

export interface DeckPublication {
  id: string;
  title: string;
  authorName: string;
  license: string;
  isPublicOptIn: boolean;
  cardCount: number;
}

export function filterPublicDecks(decks: DeckPublication[]): DeckPublication[] {
  return decks.filter((d) => d.isPublicOptIn);
}

export function forkPublicDeck(
  deck: DeckPublication,
  newOwnerId: string
): {
  title: string;
  ownerId: string;
  attribution: string;
  reviewHistoryReset: true;
} {
  return {
    title: `${deck.title} (Fork)`,
    ownerId: newOwnerId,
    attribution: `Forked from ${deck.authorName} (${deck.license})`,
    reviewHistoryReset: true,
  };
}

/* -------------------------------------------------------------------------- */
/* E21 — Group Learning Challenges                                            */
/* -------------------------------------------------------------------------- */

export interface ChallengeLedger {
  recordedKeys: Set<string>;
  pointsByUser: Record<string, number>;
  optedOutUsers: Set<string>;
}

export function recordChallengeParticipation(
  ledger: ChallengeLedger,
  params: { userId: string; eventKey: string; points: number }
): { awarded: boolean; total: number } {
  if (ledger.optedOutUsers.has(params.userId)) {
    return { awarded: false, total: 0 };
  }
  const key = `${params.userId}:${params.eventKey}`;
  if (ledger.recordedKeys.has(key)) {
    return { awarded: false, total: ledger.pointsByUser[params.userId] ?? 0 };
  }
  ledger.recordedKeys.add(key);
  const total = (ledger.pointsByUser[params.userId] ?? 0) + params.points;
  ledger.pointsByUser[params.userId] = total;
  return { awarded: true, total };
}

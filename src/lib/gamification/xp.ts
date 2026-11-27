export type VerifiedActivityType =
  | "task_completed"
  | "focus_session_completed"
  | "flashcard_reviewed"
  | "quiz_completed"
  | "habit_logged";

const ACTIVITY_XP_TABLE: Record<VerifiedActivityType, number> = {
  task_completed: 20,
  focus_session_completed: 30,
  flashcard_reviewed: 5,
  quiz_completed: 40,
  habit_logged: 15,
};

export function getXpForVerifiedActivity(activity: VerifiedActivityType): number {
  return ACTIVITY_XP_TABLE[activity];
}

export function calculateLevelFromXp(xpTotal: number): number {
  const safeXp = Math.max(0, Math.floor(xpTotal));
  return Math.floor(Math.sqrt(safeXp / 100)) + 1;
}

import { createEmptyCard, fsrs, Rating, State, type Card, type Grade } from "ts-fsrs";

export type ReviewRating = 1 | 2 | 3 | 4; // 1=Again, 2=Hard, 3=Good, 4=Easy

export interface FlashcardFsrsState {
  due: Date;
  stability: number;
  difficulty: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: State;
  last_review?: Date;
}

const scheduler = fsrs();

export function createInitialFsrsState(now: Date = new Date()): FlashcardFsrsState {
  const card = createEmptyCard(now);
  return {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review,
  };
}

export function scheduleFlashcardReview(
  current: FlashcardFsrsState,
  rating: ReviewRating,
  now: Date = new Date()
): FlashcardFsrsState {
  const card: Card = {
    due: current.due,
    stability: current.stability,
    difficulty: current.difficulty,
    scheduled_days: current.scheduled_days,
    reps: current.reps,
    lapses: current.lapses,
    state: current.state,
    last_review: current.last_review,
    learning_steps: 0,
  };

  const gradeMap: Record<ReviewRating, Grade> = {
    1: Rating.Again,
    2: Rating.Hard,
    3: Rating.Good,
    4: Rating.Easy,
  };

  const result = scheduler.repeat(card, now);
  const next = result[gradeMap[rating]].card;

  return {
    due: next.due,
    stability: next.stability,
    difficulty: next.difficulty,
    scheduled_days: next.scheduled_days,
    reps: next.reps,
    lapses: next.lapses,
    state: next.state,
    last_review: next.last_review,
  };
}

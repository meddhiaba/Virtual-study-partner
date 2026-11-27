export interface MilestoneLike {
  completed: boolean;
}

export interface EventInterval {
  id?: string;
  title: string;
  starts_at: string;
  ends_at: string;
}

export function calculateGoalProgress(milestones: MilestoneLike[]): number {
  if (milestones.length === 0) return 0;
  const completedCount = milestones.filter((m) => m.completed).length;
  return Math.round((completedCount / milestones.length) * 100);
}

export function calculateHabitStreak(
  logDatesIso: string[],
  referenceDateIso: string = new Date().toISOString().slice(0, 10)
): number {
  if (logDatesIso.length === 0) return 0;
  const uniqueDates = new Set(logDatesIso.map((d) => d.slice(0, 10)));

  let cursor = new Date(`${referenceDateIso.slice(0, 10)}T00:00:00Z`);
  if (!uniqueDates.has(cursor.toISOString().slice(0, 10))) {
    cursor = new Date(cursor.getTime() - 86_400_000);
    if (!uniqueDates.has(cursor.toISOString().slice(0, 10))) {
      return 0;
    }
  }

  let streak = 0;
  while (uniqueDates.has(cursor.toISOString().slice(0, 10))) {
    streak += 1;
    cursor = new Date(cursor.getTime() - 86_400_000);
  }
  return streak;
}

export function detectScheduleConflicts(
  existingEvents: EventInterval[],
  candidate: { id?: string; starts_at: string; ends_at: string }
): EventInterval[] {
  const cStart = new Date(candidate.starts_at).getTime();
  const cEnd = new Date(candidate.ends_at).getTime();
  if (Number.isNaN(cStart) || Number.isNaN(cEnd) || cEnd <= cStart) {
    return [];
  }

  return existingEvents.filter((ev) => {
    if (candidate.id && ev.id === candidate.id) return false;
    const eStart = new Date(ev.starts_at).getTime();
    const eEnd = new Date(ev.ends_at).getTime();
    return cStart < eEnd && cEnd > eStart;
  });
}

export function formatDurationSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

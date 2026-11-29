export interface ExistingCalendarSlot {
  id: string;
  title: string;
  startHour: number;
  endHour: number;
  pinned: boolean;
}

export interface SchedulableTask {
  id: string;
  title: string;
  durationHours: number;
  priorityWeight: number;
  dependsOnTaskIds?: string[];
}

export interface ScheduleProposalResult {
  proposedSlots: Array<{
    taskId: string;
    title: string;
    startHour: number;
    endHour: number;
    reason: string;
  }>;
  unschedulableTaskIds: string[];
  preservedPinnedCount: number;
}

/**
 * Deterministic constraint-aware rescheduler (E15).
 * Respects pinned events, sleep/rest hours, task dependencies, and daily bounds.
 * Never silently moves pinned events; reports unschedulable workloads explicitly.
 */
export function proposeConstraintAwareSchedule(params: {
  tasks: SchedulableTask[];
  existingEvents: ExistingCalendarSlot[];
  sleepEndHour?: number;
  sleepStartHour?: number;
}): ScheduleProposalResult {
  const dayStart = params.sleepEndHour ?? 8;
  const dayEnd = params.sleepStartHour ?? 22;

  const pinned = params.existingEvents.filter((e) => e.pinned);
  const occupied: Array<{ start: number; end: number }> = pinned.map((e) => ({
    start: e.startHour,
    end: e.endHour,
  }));

  const sortedTasks = params.tasks
    .slice()
    .sort((a, b) => b.priorityWeight - a.priorityWeight);

  const proposedSlots: ScheduleProposalResult["proposedSlots"] = [];
  const scheduledIds = new Set<string>();
  const unschedulableTaskIds: string[] = [];

  for (const task of sortedTasks) {
    const depsMet = (task.dependsOnTaskIds ?? []).every((id) =>
      scheduledIds.has(id)
    );
    if (!depsMet && (task.dependsOnTaskIds ?? []).length > 0) {
      unschedulableTaskIds.push(task.id);
      continue;
    }

    let placed = false;
    for (let h = dayStart; h + task.durationHours <= dayEnd; h += 1) {
      const candidateEnd = h + task.durationHours;
      const overlaps = occupied.some(
        (slot) => h < slot.end && candidateEnd > slot.start
      );
      if (!overlaps) {
        occupied.push({ start: h, end: candidateEnd });
        scheduledIds.add(task.id);
        proposedSlots.push({
          taskId: task.id,
          title: task.title,
          startHour: h,
          endHour: candidateEnd,
          reason: "Fits open window without moving pinned events",
        });
        placed = true;
        break;
      }
    }

    if (!placed) {
      unschedulableTaskIds.push(task.id);
    }
  }

  return {
    proposedSlots,
    unschedulableTaskIds,
    preservedPinnedCount: pinned.length,
  };
}

export type EisenhowerQuadrant =
  | "q1_do"
  | "q2_schedule"
  | "q3_delegate"
  | "q4_eliminate";

export function mapQuadrantToPriority(
  quadrant: EisenhowerQuadrant
): "urgent" | "high" | "medium" | "low" {
  switch (quadrant) {
    case "q1_do":
      return "urgent";
    case "q2_schedule":
      return "high";
    case "q3_delegate":
      return "medium";
    case "q4_eliminate":
      return "low";
  }
}

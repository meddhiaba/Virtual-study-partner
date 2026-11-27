import { describe, expect, it } from "vitest";
import {
  calculateGoalProgress,
  calculateHabitStreak,
  detectScheduleConflicts,
  formatDurationSeconds,
} from "@/lib/productivity/calculations";

describe("Productivity Domain Calculations", () => {
  it("computes goal progress percentage from milestones", () => {
    expect(calculateGoalProgress([])).toBe(0);
    expect(
      calculateGoalProgress([
        { completed: true },
        { completed: false },
        { completed: true },
        { completed: false },
      ])
    ).toBe(50);
    expect(
      calculateGoalProgress([{ completed: true }, { completed: true }])
    ).toBe(100);
  });

  it("computes consecutive habit streaks ending today or yesterday", () => {
    expect(calculateHabitStreak([], "2026-11-28")).toBe(0);
    expect(
      calculateHabitStreak(
        ["2026-11-28", "2026-11-27", "2026-11-26", "2026-11-24"],
        "2026-11-28"
      )
    ).toBe(3);
    expect(
      calculateHabitStreak(["2026-11-27", "2026-11-26"], "2026-11-28")
    ).toBe(2);
    expect(calculateHabitStreak(["2026-11-25"], "2026-11-28")).toBe(0);
  });

  it("detects overlapping calendar events accurately", () => {
    const existing = [
      {
        id: "e1",
        title: "Algorithms Lecture",
        starts_at: "2026-11-28T09:00:00Z",
        ends_at: "2026-11-28T10:30:00Z",
      },
      {
        id: "e2",
        title: "Lunch",
        starts_at: "2026-11-28T12:00:00Z",
        ends_at: "2026-11-28T13:00:00Z",
      },
    ];

    // Overlapping
    expect(
      detectScheduleConflicts(existing, {
        starts_at: "2026-11-28T10:00:00Z",
        ends_at: "2026-11-28T11:00:00Z",
      })
    ).toHaveLength(1);

    // Adjacent (no conflict)
    expect(
      detectScheduleConflicts(existing, {
        starts_at: "2026-11-28T10:30:00Z",
        ends_at: "2026-11-28T12:00:00Z",
      })
    ).toHaveLength(0);
  });

  it("formats focus timer seconds as MM:SS", () => {
    expect(formatDurationSeconds(1500)).toBe("25:00");
    expect(formatDurationSeconds(65)).toBe("01:05");
    expect(formatDurationSeconds(-5)).toBe("00:00");
  });
});

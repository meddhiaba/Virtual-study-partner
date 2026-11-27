import { describe, expect, it } from "vitest";
import { calculateLevelFromXp, getXpForVerifiedActivity } from "@/lib/gamification/xp";
import { generateIcsCalendar } from "@/lib/integrations/ics";

describe("Gamification XP & ICS Calendar Export", () => {
  it("computes deterministic levels from server-verified XP", () => {
    expect(calculateLevelFromXp(0)).toBe(1);
    expect(calculateLevelFromXp(100)).toBe(2);
    expect(calculateLevelFromXp(400)).toBe(3);
    expect(getXpForVerifiedActivity("focus_session_completed")).toBe(30);
  });

  it("generates valid RFC 5545 VCALENDAR output", () => {
    const ics = generateIcsCalendar("VSP 2.0", [
      {
        id: "ev-1",
        title: "Algorithms Study, Session",
        description: "Chapter 4",
        startsAt: "2026-11-28T09:00:00Z",
        endsAt: "2026-11-28T10:00:00Z",
      },
    ]);
    expect(ics).toContain("BEGIN:VCALENDAR");
    expect(ics).toContain("SUMMARY:Algorithms Study\\, Session");
    expect(ics).toContain("DTSTART:20261128T090000Z");
    expect(ics).toContain("END:VCALENDAR");
  });
});

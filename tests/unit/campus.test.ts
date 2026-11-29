import { describe, expect, it } from "vitest";
import {
  computeSyncedRoomRemaining,
  canViewPartnerCommitment,
  submitLiveQuizAnswer,
  filterPublicDecks,
  forkPublicDeck,
  recordChallengeParticipation,
} from "@/services/campus/campus-engine";

describe("Phase 18 — Virtual Study Campus (E16-E21)", () => {
  it("shares synced focus room timer state without forcing cameras (E16)", () => {
    const rem = computeSyncedRoomRemaining(
      {
        roomId: "r1",
        title: "Quiet Hall",
        quietMode: true,
        cameraForced: false,
        durationSeconds: 1500,
        startedAtMs: 100_000,
      },
      160_000
    );
    expect(rem).toBe(1440);
  });

  it("enforces mutual consent and revocation for accountability partners (E17)", () => {
    const active = {
      id: "1",
      requesterId: "u1",
      partnerId: "u2",
      status: "active" as const,
      commitment: "Daily review",
    };
    expect(canViewPartnerCommitment(active, "u2")).toBe(true);
    expect(canViewPartnerCommitment({ ...active, status: "revoked" }, "u2")).toBe(false);
  });

  it("prevents duplicate quiz and challenge points and excludes private decks (E18, E19, E21)", () => {
    const quizState = { joinCode: "VSP4", scores: {}, submittedKeys: new Set<string>() };
    expect(submitLiveQuizAnswer(quizState, { userId: "u1", questionId: "q1", isCorrect: true })).toEqual({
      accepted: true,
      score: 10,
    });
    expect(submitLiveQuizAnswer(quizState, { userId: "u1", questionId: "q1", isCorrect: true })).toEqual({
      accepted: false,
      score: 10,
    });

    const visible = filterPublicDecks([
      { id: "1", title: "Pub", authorName: "A", license: "CC-BY", isPublicOptIn: true, cardCount: 10 },
      { id: "2", title: "Priv", authorName: "B", license: "Private", isPublicOptIn: false, cardCount: 5 },
    ]);
    expect(visible).toHaveLength(1);
    const forked = forkPublicDeck(visible[0], "u2");
    expect(forked.reviewHistoryReset).toBe(true);
    expect(forked.attribution).toContain("CC-BY");

    const ledger = {
      recordedKeys: new Set<string>(),
      pointsByUser: {},
      optedOutUsers: new Set<string>(["u-out"]),
    };
    expect(recordChallengeParticipation(ledger, { userId: "u1", eventKey: "ev1", points: 25 })).toEqual({
      awarded: true,
      total: 25,
    });
    expect(recordChallengeParticipation(ledger, { userId: "u1", eventKey: "ev1", points: 25 })).toEqual({
      awarded: false,
      total: 25,
    });
    expect(recordChallengeParticipation(ledger, { userId: "u-out", eventKey: "ev2", points: 25 })).toEqual({
      awarded: false,
      total: 0,
    });
  });
});

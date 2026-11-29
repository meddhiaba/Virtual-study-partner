"use client";

import { useState } from "react";
import { Users, ShieldCheck, Trophy, BookCopy, Handshake, Gamepad2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  computeSyncedRoomRemaining,
  filterPublicDecks,
  forkPublicDeck,
  type AccountabilityPartnership,
  type DeckPublication,
} from "@/services/campus/campus-engine";

const SAMPLE_DECKS: DeckPublication[] = [
  {
    id: "d1",
    title: "Algorithms & Big-O Essentials",
    authorName: "Med Dhia",
    license: "CC-BY-4.0",
    isPublicOptIn: true,
    cardCount: 42,
  },
  {
    id: "d2",
    title: "Private Exam Notes (Excluded)",
    authorName: "User B",
    license: "Private",
    isPublicOptIn: false,
    cardCount: 18,
  },
];

export function StudyCampusView() {
  const [quietMode, setQuietMode] = useState(true);
  const [roomStartedAt, setRoomStartedAt] = useState<number | null>(null);
  const [partner, setPartner] = useState<AccountabilityPartnership>({
    id: "ap-1",
    requesterId: "me",
    partnerId: "alex",
    status: "pending",
    commitment: "Complete 2 FSRS review sessions daily",
  });
  const [quizScore, setQuizScore] = useState(0);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [challengeOptedOut, setChallengeOptedOut] = useState(false);

  const remaining = computeSyncedRoomRemaining(
    {
      roomId: "room-1",
      title: "Quiet Deep-Work Hall",
      quietMode,
      cameraForced: false,
      durationSeconds: 1500,
      startedAtMs: roomStartedAt,
    },
    roomStartedAt ?? 0
  );

  const publicDecks = filterPublicDecks(SAMPLE_DECKS);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Virtual Study Campus</h1>
        <p className="text-sm text-muted-foreground">
          Opt-in focus rooms, mutual-consent accountability partners, multiplayer quizzes, public flashcard library, and community challenges.
        </p>
      </div>

      {/* E16 Virtual Focus Rooms */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Virtual Focus Room (E16)</h2>
          </div>
          <span className="text-xs text-muted-foreground">
            Camera never forced • {quietMode ? "Quiet Mode" : "Audio Optional"}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-xl font-bold">
            {Math.floor(remaining / 60)}:00
          </span>
          <Button size="sm" onClick={() => { setRoomStartedAt(Date.now()); toast.success("Synced room timer started"); }}>
            Start Synced Timer
          </Button>
          <Button size="sm" variant="outline" onClick={() => setQuietMode((q) => !q)}>
            Toggle Quiet Mode
          </Button>
        </div>
      </section>

      {/* E17 Accountability Partners */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Handshake className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Accountability Partner (E17)</h2>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
          <div>
            <div className="font-medium">Partner: Alex · Status: {partner.status}</div>
            {partner.status === "active" && (
              <div className="text-xs text-muted-foreground">{partner.commitment}</div>
            )}
          </div>
          <div className="flex gap-2">
            {partner.status === "pending" && (
              <Button size="sm" onClick={() => setPartner({ ...partner, status: "active" })}>
                Accept Consent
              </Button>
            )}
            {partner.status === "active" && (
              <Button size="sm" variant="outline" onClick={() => setPartner({ ...partner, status: "revoked" })}>
                Revoke Access
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* E18 Multiplayer Quiz */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Multiplayer Quiz Room #VSP4 (E18)</h2>
          </div>
          <span className="font-mono text-sm font-semibold">Score: {quizScore}</span>
        </div>
        <Button
          size="sm"
          disabled={quizAnswered}
          onClick={() => {
            setQuizAnswered(true);
            setQuizScore((s) => s + 10);
            toast.success("Answer scored (+10 pts, duplicate submissions blocked)");
          }}
        >
          {quizAnswered ? "Answered (Locked)" : "Submit Correct Answer"}
        </Button>
      </section>

      {/* E19 Public Flashcard Library */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <BookCopy className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Public Flashcard Library (E19)</h2>
        </div>
        {publicDecks.map((deck) => (
          <div key={deck.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
            <div>
              <div className="font-medium">{deck.title}</div>
              <div className="text-xs text-muted-foreground">
                By {deck.authorName} · {deck.license} · {deck.cardCount} cards
              </div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                const forked = forkPublicDeck(deck, "me");
                toast.success(forked.attribution);
              }}
            >
              Fork with Attribution
            </Button>
          </div>
        ))}
      </section>

      {/* E20 & E21 Communities & Challenges */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Communities & Challenges (E20, E21)</h2>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setChallengeOptedOut((v) => !v);
              toast.info(challengeOptedOut ? "Re-joined challenge" : "Opted out of challenge");
            }}
          >
            {challengeOptedOut ? "Re-join Challenge" : "Opt Out of Leaderboard"}
          </Button>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-500" />
          <span>Moderation report/block controls active; private university groups remain isolated.</span>
        </div>
      </section>
    </div>
  );
}

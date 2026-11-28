"use client";

import { useState } from "react";
import { Layers, Plus, RotateCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  createInitialFsrsState,
  scheduleFlashcardReview,
  type FlashcardFsrsState,
  type ReviewRating,
} from "@/lib/learning/fsrs";
import { usePersistentState } from "@/hooks/use-local-crud";

interface CardEntry {
  id: string;
  front: string;
  back: string;
  fsrs: FlashcardFsrsState;
}

export default function FlashcardsPage() {
  const [cards, setCards] = usePersistentState<CardEntry[]>("vsp2:flashcards", []);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [reviewIndex, setReviewIndex] = useState<number | null>(null);
  const [flipped, setFlipped] = useState(false);

  const addCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setCards((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        front: front.trim(),
        back: back.trim(),
        fsrs: createInitialFsrsState(new Date()),
      },
    ]);
    setFront("");
    setBack("");
    toast.success("Flashcard added");
  };

  const deleteCard = (id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id));
    toast.success("Flashcard deleted");
  };

  const rateCard = (rating: ReviewRating) => {
    if (reviewIndex === null) return;
    const card = cards[reviewIndex];
    if (!card) return;
    const restoredFsrs: FlashcardFsrsState = {
      ...card.fsrs,
      due: new Date(card.fsrs.due),
      last_review: card.fsrs.last_review ? new Date(card.fsrs.last_review) : undefined,
    };
    const updated = scheduleFlashcardReview(restoredFsrs, rating, new Date());
    setCards((prev) =>
      prev.map((c, i) => (i === reviewIndex ? { ...c, fsrs: updated } : c))
    );
    setFlipped(false);
    if (reviewIndex + 1 < cards.length) {
      setReviewIndex(reviewIndex + 1);
    } else {
      setReviewIndex(null);
      toast.success("Review session complete!");
    }
  };

  const currentReviewCard = reviewIndex !== null ? cards[reviewIndex] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Flashcards &amp; FSRS</h1>
          <p className="text-sm text-muted-foreground">
            Spaced-repetition decks powered by FSRS scheduling.
          </p>
        </div>
        {cards.length > 0 && reviewIndex === null && (
          <Button
            onClick={() => {
              setReviewIndex(0);
              setFlipped(false);
            }}
          >
            Start Review ({cards.length})
          </Button>
        )}
      </div>

      {currentReviewCard ? (
        <Card className="mx-auto max-w-xl text-center">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Badge>
                Card {(reviewIndex ?? 0) + 1} / {cards.length}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setReviewIndex(null)}>
                Exit
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6 py-8">
            <div className="min-h-28 flex items-center justify-center text-lg font-medium">
              {flipped ? currentReviewCard.back : currentReviewCard.front}
            </div>

            {!flipped ? (
              <Button onClick={() => setFlipped(true)} className="gap-2">
                <RotateCw className="h-4 w-4" />
                Show Answer
              </Button>
            ) : (
              <div className="grid grid-cols-4 gap-2">
                <Button variant="destructive" size="sm" onClick={() => rateCard(1)}>
                  Again
                </Button>
                <Button variant="outline" size="sm" onClick={() => rateCard(2)}>
                  Hard
                </Button>
                <Button variant="default" size="sm" onClick={() => rateCard(3)}>
                  Good
                </Button>
                <Button variant="secondary" size="sm" onClick={() => rateCard(4)}>
                  Easy
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <form onSubmit={addCard} className="grid gap-2 sm:grid-cols-5">
            <Input
              className="sm:col-span-2"
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Question / Front"
              aria-label="Flashcard front"
            />
            <Input
              className="sm:col-span-2"
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Answer / Back"
              aria-label="Flashcard back"
            />
            <Button type="submit" className="gap-1.5">
              <Plus className="h-4 w-4" />
              Add Card
            </Button>
          </form>

          {cards.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
                <Layers className="h-8 w-8 mb-2 opacity-50" />
                No flashcards yet. Add a card above to start FSRS reviews.
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((c) => (
                <Card key={c.id}>
                  <CardHeader className="flex flex-row items-start justify-between pb-2">
                    <CardTitle className="text-sm">{c.front}</CardTitle>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteCard(c.id)}
                      aria-label="Delete flashcard"
                    >
                      <Trash2 className="h-3.5 w-3.5 text-error" />
                    </Button>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground space-y-1">
                    <p>{c.back}</p>
                    <Badge variant="secondary">Reps: {c.fsrs.reps}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

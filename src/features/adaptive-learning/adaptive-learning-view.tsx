"use client";

import { useState } from "react";
import { Compass, Plus, SlidersHorizontal } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  evaluateObjectiveMastery,
  type LearningObjectiveInput,
} from "@/services/adaptive-learning/adaptive-service";

const DEFAULT_OBJECTIVES: LearningObjectiveInput[] = [
  {
    id: "obj-1",
    title: "Distributed Systems & Consensus",
    targetMastery: 0.8,
    quizScores: [0.65, 0.72],
    flashcardRetention: 0.78,
    dueCardsCount: 6,
    confidenceRating: 3,
  },
];

export function AdaptiveLearningView() {
  const [objectives, setObjectives] = usePersistentState<LearningObjectiveInput[]>(
    "vsp_learning_objectives",
    DEFAULT_OBJECTIVES
  );

  const [newTitle, setNewTitle] = useState("");
  const [overrideTargetId, setOverrideTargetId] = useState<string | null>(null);
  const [overrideScore, setOverrideScore] = useState("80");

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    setObjectives([
      {
        id: `obj-${Date.now()}`,
        title: newTitle.trim(),
        targetMastery: 0.8,
        quizScores: [],
        flashcardRetention: 0,
        dueCardsCount: 0,
      },
      ...objectives,
    ]);
    setNewTitle("");
    toast.success("Learning objective added");
  };

  const handleApplyOverride = (id: string) => {
    const pct = Math.max(0, Math.min(100, Number(overrideScore) || 0));
    setObjectives(
      objectives.map((obj) =>
        obj.id === id
          ? {
              ...obj,
              manualOverrideScore: pct / 100,
              overrideReason: "Manual learner adjustment",
            }
          : obj
      )
    );
    setOverrideTargetId(null);
    toast.success("Manual mastery override applied");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Compass className="size-6 text-primary" />
          Adaptive Learning
        </h1>
        <p className="text-sm text-muted-foreground">
          FSRS-informed mastery heuristics with transparent explanations and manual learner overrides.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Learning Objective</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddObjective} className="flex gap-2">
            <Input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g., Linear Algebra — Eigenvalues"
              aria-label="Learning objective title"
            />
            <Button type="submit">
              <Plus className="size-4 mr-1.5" /> Add Objective
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {objectives.map((obj) => {
          const result = evaluateObjectiveMastery(obj);
          const pct = Math.round(result.score * 100);
          return (
            <Card key={obj.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{obj.title}</CardTitle>
                    <CardDescription>Target: {Math.round(obj.targetMastery * 100)}%</CardDescription>
                  </div>
                  <Badge variant={pct >= obj.targetMastery * 100 ? "default" : "secondary"}>
                    {pct}% {result.isManualOverride ? "(Override)" : "Heuristic"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-muted-foreground">{result.basisSummary}</p>
                <div className="rounded-xl bg-muted/50 p-3 text-sm space-y-1">
                  <p className="font-medium">Next Step: {result.recommendedAction.replace("_", " ")}</p>
                  <p className="text-xs text-muted-foreground">{result.recommendationRationale}</p>
                </div>
                <p className="text-[11px] text-muted-foreground italic">{result.disclaimer}</p>
                {overrideTargetId === obj.id ? (
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={overrideScore}
                      onChange={(e) => setOverrideScore(e.target.value)}
                      className="w-24"
                      aria-label="Override mastery percentage"
                    />
                    <Button size="sm" onClick={() => handleApplyOverride(obj.id)}>Apply</Button>
                    <Button size="sm" variant="ghost" onClick={() => setOverrideTargetId(null)}>Cancel</Button>
                  </div>
                ) : (
                  <Button variant="outline" size="sm" onClick={() => setOverrideTargetId(obj.id)}>
                    <SlidersHorizontal className="size-3.5 mr-1.5" /> Override Mastery
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Target, Plus, CheckSquare, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calculateGoalProgress } from "@/lib/productivity/calculations";
import { usePersistentState } from "@/hooks/use-local-crud";

interface GoalItem {
  id: string;
  title: string;
  category: "personal" | "academic" | "professional";
  milestones: Array<{ id: string; title: string; completed: boolean }>;
}

export default function GoalsPage() {
  const [goals, setGoals] = usePersistentState<GoalItem[]>("vsp2:goals", []);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<GoalItem["category"]>("academic");
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const addGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setGoals((prev) => [
      { id: crypto.randomUUID(), title: title.trim(), category, milestones: [] },
      ...prev,
    ]);
    setTitle("");
    toast.success("Goal created");
  };

  const deleteGoal = (goalId: string) => {
    setGoals((prev) => prev.filter((g) => g.id !== goalId));
    toast.success("Goal deleted");
  };

  const addMilestone = (goalId: string) => {
    const text = (milestoneInputs[goalId] ?? "").trim();
    if (!text) return;
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              milestones: [
                ...g.milestones,
                { id: crypto.randomUUID(), title: text, completed: false },
              ],
            }
          : g
      )
    );
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: "" }));
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setGoals((prev) =>
      prev.map((g) =>
        g.id === goalId
          ? {
              ...g,
              milestones: g.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : g
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Goals &amp; Milestones</h1>
        <p className="text-sm text-muted-foreground">
          Track academic, professional, and personal goals with measurable milestones.
        </p>
      </div>

      <form onSubmit={addGoal} className="flex flex-col sm:flex-row gap-2 max-w-xl">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Goal title (e.g. Master Distributed Systems)"
          aria-label="Goal title"
        />
        <select
          aria-label="Goal category"
          value={category}
          onChange={(e) => setCategory(e.target.value as GoalItem["category"])}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm"
        >
          <option value="academic">Academic</option>
          <option value="professional">Professional</option>
          <option value="personal">Personal</option>
        </select>
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Add Goal
        </Button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {goals.length === 0 ? (
          <Card className="md:col-span-2">
            <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <Target className="h-8 w-8 mb-2 opacity-50" />
              No active goals yet. Create one above to start tracking milestones.
            </CardContent>
          </Card>
        ) : (
          goals.map((goal) => {
            const progress = calculateGoalProgress(goal.milestones);
            return (
              <Card key={goal.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{goal.title}</CardTitle>
                    <div className="flex items-center gap-1.5">
                      <Badge>{goal.category}</Badge>
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteGoal(goal.id)}
                        aria-label="Delete goal"
                      >
                        <Trash2 className="h-4 w-4 text-error" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Progress</span>
                      <span className="font-mono">{progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                      <div
                        className="h-full bg-primary transition-[width] duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-1.5">
                    {goal.milestones.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => toggleMilestone(goal.id, m.id)}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          {m.completed ? (
                            <CheckSquare className="h-4 w-4 text-success" />
                          ) : (
                            <Square className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className={m.completed ? "line-through text-muted-foreground" : ""}>
                            {m.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <Input
                      value={milestoneInputs[goal.id] ?? ""}
                      onChange={(e) =>
                        setMilestoneInputs((prev) => ({
                          ...prev,
                          [goal.id]: e.target.value,
                        }))
                      }
                      placeholder="Add milestone..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => addMilestone(goal.id)}
                    >
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

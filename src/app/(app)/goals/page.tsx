"use client";

import { useState } from "react";
import { Target, Plus, CheckSquare, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { calculateGoalProgress } from "@/lib/productivity/calculations";
import { usePersistentState } from "@/hooks/use-local-crud";
import { cn } from "@/lib/utils";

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
  const [filterCat, setFilterCat] = useState<string>("all");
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

  const visibleGoals =
    filterCat === "all" ? goals : goals.filter((g) => g.category === filterCat);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Goals &amp; Milestones</h1>
          <p className="text-sm text-muted-foreground">
            Track academic, professional, and personal goals with measurable milestones.
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-border bg-surface p-1">
          {["all", "academic", "professional", "personal"].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilterCat(cat)}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors cursor-pointer",
                filterCat === cat
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={addGoal}
        className="elevated-card flex flex-col sm:flex-row gap-2 rounded-xl border border-border bg-surface p-3"
      >
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New goal (e.g. Master Distributed Systems)"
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
        {visibleGoals.length === 0 ? (
          <div className="md:col-span-2 rounded-xl border border-dashed border-border bg-surface/50 flex flex-col items-center py-14 text-center text-sm text-muted-foreground">
            <Target className="h-8 w-8 mb-2 opacity-40" />
            No goals in this view yet. Add one above to start tracking milestones.
          </div>
        ) : (
          visibleGoals.map((goal) => {
            const progress = calculateGoalProgress(goal.milestones);
            return (
              <div
                key={goal.id}
                className="elevated-card card-interactive rounded-xl border border-border bg-surface p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <h3 className="font-semibold text-base">{goal.title}</h3>
                    <Badge>{goal.category}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-semibold tabular-nums">
                      {progress}%
                    </span>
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

                <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-200"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <ul className="space-y-2">
                  {goal.milestones.map((m) => (
                    <li key={m.id}>
                      <button
                        type="button"
                        onClick={() => toggleMilestone(goal.id, m.id)}
                        className="flex items-center gap-2 text-sm cursor-pointer"
                      >
                        {m.completed ? (
                          <CheckSquare className="h-4 w-4 text-success shrink-0" />
                        ) : (
                          <Square className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <span
                          className={
                            m.completed ? "line-through text-muted-foreground" : ""
                          }
                        >
                          {m.title}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="flex gap-2 pt-1">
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
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

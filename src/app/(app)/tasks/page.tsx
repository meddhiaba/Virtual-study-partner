"use client";

import { useState } from "react";
import { Plus, LayoutList, Columns3, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { createTaskAction, updateTaskStatusAction } from "@/actions/productivity";

export interface TaskItem {
  id: string;
  title: string;
  status: "todo" | "in_progress" | "review" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  due_at: string | null;
}

const COLUMNS: Array<{ id: TaskItem["status"]; label: string }> = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" },
];

export default function TasksPage() {
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState<TaskItem["priority"]>("medium");
  const [filterPriority, setFilterPriority] = useState<string>("all");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const optimistic: TaskItem = {
      id: crypto.randomUUID(),
      title: trimmed,
      status: "todo",
      priority,
      due_at: null,
    };
    setTasks((prev) => [optimistic, ...prev]);
    setNewTitle("");

    // Server persistence when workspace is active
    await createTaskAction({
      workspaceId: "00000000-0000-0000-0000-000000000000",
      title: trimmed,
      priority,
      status: "todo",
      description: "",
    }).catch(() => null);
  };

  const moveStatus = async (id: string, status: TaskItem["status"]) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    await updateTaskStatusAction({
      workspaceId: "00000000-0000-0000-0000-000000000000",
      taskId: id,
      status,
    }).catch(() => null);
  };

  const visibleTasks =
    filterPriority === "all"
      ? tasks
      : tasks.filter((t) => t.priority === filterPriority);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks &amp; Kanban</h1>
          <p className="text-sm text-muted-foreground">
            Organize tasks by priority, status, and linked goals.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter by priority"
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="h-9 rounded-lg border border-border bg-surface px-2.5 text-sm"
          >
            <option value="all">All priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <Button
            variant={view === "kanban" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("kanban")}
          >
            <Columns3 className="h-4 w-4" />
            Board
          </Button>
          <Button
            variant={view === "list" ? "default" : "outline"}
            size="sm"
            onClick={() => setView("list")}
          >
            <LayoutList className="h-4 w-4" />
            List
          </Button>
        </div>
      </div>

      {/* Create Task Bar */}
      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <Input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a task (e.g. Complete Linear Algebra Problem Set 3)..."
          aria-label="New task title"
        />
        <select
          aria-label="Task priority"
          value={priority}
          onChange={(e) => setPriority(e.target.value as TaskItem["priority"])}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Add Task
        </Button>
      </form>

      {view === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {COLUMNS.map((col) => {
            const colTasks = visibleTasks.filter((t) => t.status === col.id);
            return (
              <Card key={col.id} className="bg-surface-muted/40">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm">{col.label}</CardTitle>
                    <Badge variant="secondary">{colTasks.length}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {colTasks.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      No tasks in {col.label}
                    </p>
                  ) : (
                    colTasks.map((task) => (
                      <div
                        key={task.id}
                        className="rounded-lg border border-border bg-surface p-3 space-y-2 shadow-2xs"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span
                            className={cn(
                              "text-sm font-medium",
                              task.status === "done" && "line-through text-muted-foreground"
                            )}
                          >
                            {task.title}
                          </span>
                          <Badge
                            variant={
                              task.priority === "urgent" || task.priority === "high"
                                ? "error"
                                : "secondary"
                            }
                          >
                            {task.priority}
                          </Badge>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {COLUMNS.filter((c) => c.id !== task.status).map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => moveStatus(task.id, c.id)}
                              className="rounded border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground hover:bg-surface-muted hover:text-foreground cursor-pointer"
                            >
                              &rarr; {c.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <CardContent className="divide-y divide-border p-0">
            {visibleTasks.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No tasks yet. Add one above to get started.
              </p>
            ) : (
              visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <button
                    type="button"
                    onClick={() =>
                      moveStatus(task.id, task.status === "done" ? "todo" : "done")
                    }
                    className="flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    {task.status === "done" ? (
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                    ) : (
                      <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                    )}
                    <span
                      className={cn(
                        "text-sm font-medium",
                        task.status === "done" && "line-through text-muted-foreground"
                      )}
                    >
                      {task.title}
                    </span>
                  </button>
                  <Badge variant="secondary">{task.priority}</Badge>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

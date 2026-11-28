"use client";

import { useState } from "react";
import {
  Plus,
  LayoutList,
  Columns3,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  Check,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePersistentState } from "@/hooks/use-local-crud";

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
  const [tasks, setTasks] = usePersistentState<TaskItem[]>("vsp2:tasks", []);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [newTitle, setNewTitle] = useState("");
  const [priority, setPriority] = useState<TaskItem["priority"]>("medium");
  const [filterPriority, setFilterPriority] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;

    const item: TaskItem = {
      id: crypto.randomUUID(),
      title: trimmed,
      status: "todo",
      priority,
      due_at: null,
    };
    setTasks((prev) => [item, ...prev]);
    setNewTitle("");
    toast.success("Task created");
  };

  const moveStatus = (id: string, status: TaskItem["status"]) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  const saveEdit = (id: string) => {
    const trimmed = editTitle.trim();
    if (!trimmed) return;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, title: trimmed } : t)));
    setEditingId(null);
    toast.success("Task updated");
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    toast.success("Task deleted");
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
            Create, edit, prioritize, move, and delete tasks across Board and List views.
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
                        {editingId === task.id ? (
                          <div className="flex items-center gap-1">
                            <Input
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              className="h-7 text-xs"
                            />
                            <Button size="icon" variant="ghost" onClick={() => saveEdit(task.id)} aria-label="Save">
                              <Check className="h-3.5 w-3.5 text-success" />
                            </Button>
                            <Button size="icon" variant="ghost" onClick={() => setEditingId(null)} aria-label="Cancel">
                              <X className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        ) : (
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
                        )}
                        <div className="flex items-center justify-between gap-1 pt-1">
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
                          <div className="flex items-center">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(task.id);
                                setEditTitle(task.title);
                              }}
                              aria-label="Edit task"
                              className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              aria-label="Delete task"
                              className="p-1 text-muted-foreground hover:text-error cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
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
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{task.priority}</Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteTask(task.id)}
                      aria-label="Delete task"
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

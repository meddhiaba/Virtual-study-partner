"use client";

import { useState } from "react";
import { CalendarRange, Grid2X2, Check, Undo2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  proposeConstraintAwareSchedule,
  mapQuadrantToPriority,
  type EisenhowerQuadrant,
  type ScheduleProposalResult,
} from "@/services/scheduler/constraint-scheduler";

interface MatrixTask {
  id: string;
  title: string;
  quadrant: EisenhowerQuadrant;
  priority: "urgent" | "high" | "medium" | "low";
}

const INITIAL_MATRIX_TASKS: MatrixTask[] = [
  { id: "t1", title: "Submit Algorithms Assignment", quadrant: "q1_do", priority: "urgent" },
  { id: "t2", title: "Review FSRS Flashcard Deck", quadrant: "q2_schedule", priority: "high" },
  { id: "t3", title: "Organize Lab Notes", quadrant: "q3_delegate", priority: "medium" },
  { id: "t4", title: "Archive Old Bookmarks", quadrant: "q4_eliminate", priority: "low" },
];

export function ScheduleInboxView() {
  const [proposal, setProposal] = useState<ScheduleProposalResult | null>(null);
  const [approved, setApproved] = useState(false);
  const [tasks, setTasks] = useState<MatrixTask[]>(INITIAL_MATRIX_TASKS);

  function handleGenerateProposal() {
    const res = proposeConstraintAwareSchedule({
      tasks: [
        { id: "t1", title: "Algorithms Revision", durationHours: 2, priorityWeight: 10 },
        { id: "t2", title: "FSRS Review Block", durationHours: 1, priorityWeight: 8 },
        { id: "t3", title: "Heavy Deep Work", durationHours: 12, priorityWeight: 2 },
      ],
      existingEvents: [
        { id: "e1", title: "Pinned Lecture", startHour: 9, endHour: 11, pinned: true },
        { id: "e2", title: "Pinned Lab", startHour: 14, endHour: 16, pinned: true },
      ],
      sleepEndHour: 8,
      sleepStartHour: 22,
    });
    setProposal(res);
    setApproved(false);
    toast.info("Generated constraint-aware schedule diff");
  }

  function moveTaskQuadrant(taskId: string, quadrant: EisenhowerQuadrant) {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId ? { ...t, quadrant, priority: mapQuadrantToPriority(quadrant) } : t
      )
    );
    toast.success("Updated canonical task priority");
  }

  const quadrants: Array<{ id: EisenhowerQuadrant; label: string }> = [
    { id: "q1_do", label: "Q1: Urgent & Important (Do)" },
    { id: "q2_schedule", label: "Q2: Not Urgent & Important (Schedule)" },
    { id: "q3_delegate", label: "Q3: Urgent & Not Important (Delegate)" },
    { id: "q4_eliminate", label: "Q4: Neither (Eliminate)" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Scheduling Review Inbox</h1>
        <p className="text-sm text-muted-foreground">
          Constraint-aware automatic rescheduling with pinned-event protection, undo, and Eisenhower priority matrix.
        </p>
      </div>

      {/* E15 Constraint-Aware Rescheduler */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarRange className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Rescheduling Diff Preview (E15)</h2>
          </div>
          <Button onClick={handleGenerateProposal}>Simulate Delayed Task Reschedule</Button>
        </div>

        {proposal && (
          <div className="space-y-3">
            <div className="text-xs text-muted-foreground">
              Preserved pinned events: {proposal.preservedPinnedCount}
            </div>
            <div className="space-y-2">
              {proposal.proposedSlots.map((slot) => (
                <div key={slot.taskId} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-medium">{slot.title}</span>
                    <div className="text-xs text-muted-foreground">{slot.reason}</div>
                  </div>
                  <span className="font-mono text-xs">
                    {slot.startHour}:00 – {slot.endHour}:00
                  </span>
                </div>
              ))}
            </div>
            {proposal.unschedulableTaskIds.length > 0 && (
              <div className="flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                <span>
                  Unschedulable within daily bounds: {proposal.unschedulableTaskIds.join(", ")}
                </span>
              </div>
            )}
            <div className="flex gap-2">
              {!approved ? (
                <Button onClick={() => { setApproved(true); toast.success("Schedule proposal applied"); }}>
                  <Check className="h-4 w-4 mr-1" /> Approve & Apply
                </Button>
              ) : (
                <Button variant="outline" onClick={() => { setApproved(false); toast.info("Schedule proposal undone"); }}>
                  <Undo2 className="h-4 w-4 mr-1" /> Undo Applied Schedule
                </Button>
              )}
            </div>
          </div>
        )}
      </section>

      {/* E23 Eisenhower Priority Matrix */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Grid2X2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Eisenhower Priority Matrix (E23)</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {quadrants.map((q) => (
            <div key={q.id} className="rounded-lg border p-4 space-y-2">
              <h3 className="font-medium text-sm">{q.label}</h3>
              {tasks
                .filter((t) => t.quadrant === q.id)
                .map((task) => (
                  <div key={task.id} className="flex items-center justify-between gap-2 rounded border p-2 text-sm">
                    <span>
                      {task.title}{" "}
                      <span className="text-xs text-muted-foreground">({task.priority})</span>
                    </span>
                    <select
                      aria-label={`Move ${task.title}`}
                      value={task.quadrant}
                      onChange={(e) => moveTaskQuadrant(task.id, e.target.value as EisenhowerQuadrant)}
                      className="rounded border bg-background px-2 py-1 text-xs"
                    >
                      {quadrants.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.id.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

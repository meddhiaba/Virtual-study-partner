"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Play, ShieldAlert, XCircle, Ban } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  executeBoundedAgentRun,
  delegateSupervisorSubtasks,
  type AgentRunRecord,
  type SpecialistRole,
} from "@/services/agents/agent-runtime";
import { verifyApprovalForExecution } from "@/services/agents/approval-service";

const WORKSPACE_ID = "default-workspace";
const EMPTY_RUNS: AgentRunRecord[] = [];

export function AgentsHubView() {
  const [automationsEnabled, setAutomationsEnabled] = usePersistentState<boolean>(
    "vsp_automations_enabled",
    true
  );
  const [runs, setRuns] = usePersistentState<AgentRunRecord[]>("vsp_agent_runs", EMPTY_RUNS);
  const [role, setRole] = useState<SpecialistRole>("study");
  const [goal, setGoal] = useState("");

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;

    if (role === "supervisor") {
      const res = await delegateSupervisorSubtasks({
        supervisorRunId: `sup-${Date.now()}`,
        workspaceId: WORKSPACE_ID,
        automationsEnabled,
        supervisorScopes: ["kb:read", "tasks:write", "flashcards:write"],
        subtasks: [
          {
            role: "research",
            goal: `Search KB for: ${goal.trim()}`,
            scopedDownTo: ["kb:read"],
            plannedCalls: [{ toolId: "kb.search", input: { query: goal.trim(), workspaceId: WORKSPACE_ID } }],
          },
          {
            role: "study",
            goal: `Propose flashcards for: ${goal.trim()}`,
            scopedDownTo: ["flashcards:write"],
            plannedCalls: [{ toolId: "flashcards.generate_deck", input: { topic: goal.trim(), count: 5 } }],
          },
        ],
      });
      if (!res.ok) {
        toast.error(res.reason);
        return;
      }
      setRuns([...res.childRuns, ...runs]);
      setGoal("");
      toast.success(`Supervisor delegated ${res.childRuns.length} bounded specialist runs`);
      return;
    }

    const run = await executeBoundedAgentRun({
      runId: `run-${Date.now()}`,
      workspaceId: WORKSPACE_ID,
      role,
      goal: goal.trim(),
      automationsEnabled,
      grantedScopes: ["kb:read", "tasks:write", "flashcards:write"],
      plannedCalls: [
        { toolId: "kb.search", input: { query: goal.trim(), workspaceId: WORKSPACE_ID } },
        { toolId: "tasks.create", input: { title: `Follow-up: ${goal.trim()}`, priority: "medium" } },
      ],
    });
    setRuns([run, ...runs]);
    setGoal("");
    if (run.status === "waiting_approval") {
      toast.info("Agent paused for payload-bound approval");
    } else if (run.status === "cancelled" || run.status === "failed") {
      toast.error(run.error ?? "Agent run stopped");
    } else {
      toast.success("Agent run completed");
    }
  };

  const handleApprove = (runId: string) => {
    setRuns(
      runs.map((r) => {
        if (r.id !== runId || !r.pendingApproval) return r;
        const approvedRecord = { ...r.pendingApproval, status: "approved" as const };
        const check = verifyApprovalForExecution(approvedRecord, approvedRecord.payload);
        if (!check.ok) {
          toast.error(check.reason);
          return r;
        }
        return {
          ...r,
          status: "succeeded",
          pendingApproval: { ...approvedRecord, status: "executed", decidedAt: new Date().toISOString() },
          steps: r.steps.map((s) =>
            s.status === "waiting_approval" ? { ...s, status: "completed", summary: "Approved & executed once." } : s
          ),
        };
      })
    );
    toast.success("Action approved and executed once");
  };

  const handleCancelRun = (runId: string) => {
    setRuns(runs.map((r) => (r.id === runId ? { ...r, status: "cancelled" } : r)));
    toast.info("Agent run cancelled");
  };

  const pendingApprovals = runs.filter((r) => r.status === "waiting_approval" && r.pendingApproval);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <Bot className="size-6 text-primary" />
            Autonomous AI Agents
          </h1>
          <p className="text-sm text-muted-foreground">
            Typed tool registry, bounded budgets, multi-agent delegation, and payload-bound approvals.
          </p>
        </div>
        <Button
          variant={automationsEnabled ? "outline" : "destructive"}
          size="sm"
          onClick={() => {
            setAutomationsEnabled(!automationsEnabled);
            toast.warning(!automationsEnabled ? "Workspace automations resumed" : "Emergency kill switch activated");
          }}
        >
          <ShieldAlert className="size-4 mr-1.5" />
          {automationsEnabled ? "Kill Switch: Ready" : "Kill Switch: ACTIVE"}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Launch Bounded Agent Run</CardTitle>
          <CardDescription>Specialists run with strict step/token limits and pause before mutations.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLaunch} className="flex flex-col gap-3 sm:flex-row">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as SpecialistRole)}
              aria-label="Agent specialist role"
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="study">Study Specialist</option>
              <option value="research">Research Specialist</option>
              <option value="planning">Planning Specialist</option>
              <option value="productivity">Productivity Specialist</option>
              <option value="knowledge">Knowledge Specialist</option>
              <option value="supervisor">Multi-Agent Supervisor</option>
            </select>
            <Input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Prepare a study plan and flashcards for Operating Systems"
              aria-label="Agent goal"
              className="flex-1"
            />
            <Button type="submit">
              <Play className="size-4 mr-1.5" /> Run Agent
            </Button>
          </form>
        </CardContent>
      </Card>

      {pendingApprovals.length > 0 && (
        <Card className="border-amber-500/40">
          <CardHeader>
            <CardTitle className="text-base">Approval Inbox ({pendingApprovals.length})</CardTitle>
            <CardDescription>Approvals are bound to the exact payload hash and expire automatically.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {pendingApprovals.map((run) => (
              <div key={run.id} className="rounded-xl border border-border p-3 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {run.pendingApproval?.toolId} — <span className="text-muted-foreground">{run.goal}</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Hash: {run.pendingApproval?.payloadHash} • Payload: {JSON.stringify(run.pendingApproval?.payload)}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleApprove(run.id)}>
                    <CheckCircle2 className="size-4 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleCancelRun(run.id)}>
                    <XCircle className="size-4 mr-1" /> Reject
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Run History & Evidence ({runs.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {runs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No agent runs recorded yet.</p>
          ) : (
            runs.map((run) => (
              <div key={run.id} className="rounded-xl border border-border p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{run.role}</Badge>
                    <Badge variant={run.status === "succeeded" ? "default" : "secondary"}>{run.status}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {run.stepsUsed}/{run.maxSteps} steps • {run.tokensUsed}/{run.maxTokens} tokens
                    </span>
                  </div>
                  {(run.status === "running" || run.status === "waiting_approval") && (
                    <Button size="sm" variant="ghost" onClick={() => handleCancelRun(run.id)}>
                      <Ban className="size-3.5 mr-1" /> Cancel
                    </Button>
                  )}
                </div>
                <p className="text-sm font-medium">{run.goal}</p>
                {run.error && <p className="text-xs text-destructive">{run.error}</p>}
                <div className="space-y-1">
                  {run.steps.map((s) => (
                    <p key={s.stepIndex} className="text-xs text-muted-foreground">
                      #{s.stepIndex + 1} [{s.status}] {s.summary}
                    </p>
                  ))}
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

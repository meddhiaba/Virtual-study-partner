import { describe, expect, it } from "vitest";
import {
  executeBoundedAgentRun,
  delegateSupervisorSubtasks,
} from "@/services/agents/agent-runtime";
import {
  createApprovalRequest,
  verifyApprovalForExecution,
} from "@/services/agents/approval-service";
import { validateWorkflowDag } from "@/services/workflows/workflow-engine";

describe("Phase 12 — Bounded Agent Runtime & Tool Registry", () => {
  it("rejects hallucinated/unregistered tools and missing scopes", async () => {
    const hallucinated = await executeBoundedAgentRun({
      runId: "r1",
      workspaceId: "ws-1",
      role: "research",
      goal: "Run shell",
      automationsEnabled: true,
      grantedScopes: ["kb:read"],
      plannedCalls: [{ toolId: "shell.exec", input: { cmd: "ls" } }],
    });
    expect(hallucinated.status).toBe("failed");
    expect(hallucinated.error).toMatch(/not in the central registry/i);

    const noScope = await executeBoundedAgentRun({
      runId: "r2",
      workspaceId: "ws-1",
      role: "productivity",
      goal: "Create task without scope",
      automationsEnabled: true,
      grantedScopes: ["kb:read"], // missing tasks:write
      plannedCalls: [{ toolId: "tasks.create", input: { title: "Test", priority: "low" } }],
    });
    expect(noScope.status).toBe("failed");
    expect(noScope.error).toMatch(/missing required scope/i);
  });

  it("halts immediately when workspace kill switch is active and enforces step budget", async () => {
    const killed = await executeBoundedAgentRun({
      runId: "r3",
      workspaceId: "ws-1",
      role: "study",
      goal: "Study",
      automationsEnabled: false,
      grantedScopes: ["kb:read"],
      plannedCalls: [{ toolId: "kb.search", input: { query: "math", workspaceId: "ws-1" } }],
    });
    expect(killed.status).toBe("cancelled");

    const overBudget = await executeBoundedAgentRun({
      runId: "r4",
      workspaceId: "ws-1",
      role: "study",
      goal: "Too many steps",
      automationsEnabled: true,
      grantedScopes: ["kb:read"],
      maxSteps: 1,
      plannedCalls: [
        { toolId: "kb.search", input: { query: "a", workspaceId: "ws-1" } },
        { toolId: "kb.search", input: { query: "b", workspaceId: "ws-1" } },
      ],
    });
    expect(overBudget.status).toBe("failed");
    expect(overBudget.error).toMatch(/step budget/i);
  });

  it("pauses on high_write tools and prevents payload tampering, expiry, and replay", async () => {
    const now = new Date("2026-11-29T12:00:00.000Z");
    const run = await executeBoundedAgentRun({
      runId: "r5",
      workspaceId: "ws-1",
      role: "productivity",
      goal: "Create task",
      automationsEnabled: true,
      grantedScopes: ["tasks:write"],
      plannedCalls: [{ toolId: "tasks.create", input: { title: "Read Ch 5", priority: "high" } }],
      now,
    });
    expect(run.status).toBe("waiting_approval");
    const approval = createApprovalRequest({
      id: "apr-1",
      runId: "r5",
      toolId: "tasks.create",
      payload: { title: "Read Ch 5", priority: "high" },
      ttlMinutes: 15,
      now,
    });
    const approved = { ...approval, status: "approved" as const };

    // Tampered payload rejected
    const tampered = verifyApprovalForExecution(
      approved,
      { title: "Delete all data", priority: "high" },
      new Date("2026-11-29T12:05:00.000Z")
    );
    expect(tampered.ok).toBe(false);

    // Expired approval rejected
    const expired = verifyApprovalForExecution(
      approved,
      { title: "Read Ch 5", priority: "high" },
      new Date("2026-11-29T12:20:00.000Z")
    );
    expect(expired.ok).toBe(false);

    // Valid approval accepted once, then blocked on replay
    const valid = verifyApprovalForExecution(
      approved,
      { title: "Read Ch 5", priority: "high" },
      new Date("2026-11-29T12:05:00.000Z")
    );
    expect(valid.ok).toBe(true);

    const replay = verifyApprovalForExecution(
      { ...approved, status: "executed" },
      { title: "Read Ch 5", priority: "high" },
      new Date("2026-11-29T12:05:00.000Z")
    );
    expect(replay.ok).toBe(false);
  });

  it("enforces supervisor fan-out and prevents privilege escalation", async () => {
    const res = await delegateSupervisorSubtasks({
      supervisorRunId: "sup-1",
      workspaceId: "ws-1",
      automationsEnabled: true,
      supervisorScopes: ["kb:read"], // does NOT have tasks:write
      subtasks: [
        {
          role: "productivity",
          goal: "Attempt privilege escalation",
          scopedDownTo: ["kb:read", "tasks:write"],
          plannedCalls: [{ toolId: "tasks.create", input: { title: "Sneaky", priority: "high" } }],
        },
      ],
    });
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.childRuns[0].status).toBe("failed");
      expect(res.childRuns[0].error).toMatch(/missing required scope/i);
    }
  });
});

describe("Phase 12 — Visual Workflow DAG Validator", () => {
  it("accepts valid DAGs and rejects cycles or missing triggers", () => {
    const valid = validateWorkflowDag({
      nodes: [
        { id: "n1", type: "trigger", label: "Doc uploaded" },
        { id: "n2", type: "action", label: "Summarize" },
      ],
      edges: [{ id: "e1", source: "n1", target: "n2" }],
    });
    expect(valid.valid).toBe(true);
    expect(valid.executionOrder).toEqual(["n1", "n2"]);

    const cyclic = validateWorkflowDag({
      nodes: [
        { id: "n1", type: "trigger", label: "Doc uploaded" },
        { id: "n2", type: "action", label: "Summarize" },
      ],
      edges: [
        { id: "e1", source: "n1", target: "n2" },
        { id: "e2", source: "n2", target: "n1" },
      ],
    });
    expect(cyclic.valid).toBe(false);
    expect(cyclic.errors.join(" ")).toMatch(/cycle/i);
  });
});

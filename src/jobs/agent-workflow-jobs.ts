import { inngest } from "@/jobs/client";
import { executeBoundedAgentRun } from "@/services/agents/agent-runtime";
import { validateWorkflowDag, type WorkflowGraph } from "@/services/workflows/workflow-engine";

export const durableAgentWorkflow = inngest.createFunction(
  {
    id: "vsp-durable-agent-workflow",
    triggers: [{ event: "vsp/workflow.triggered" }],
    retries: 2,
    idempotency: "event.data.idempotencyKey",
    cancelOn: [
      {
        event: "vsp/workflow.cancelled",
        match: "data.runId",
      },
    ],
  },
  async ({ event, step }) => {
    const graph = event.data.graph as WorkflowGraph;
    const validation = await step.run("validate-dag", async () => {
      return validateWorkflowDag(graph);
    });

    if (!validation.valid) {
      return { status: "failed", errors: validation.errors };
    }

    const agentRun = await step.run("execute-bounded-agent", async () => {
      return executeBoundedAgentRun({
        runId: String(event.data.runId ?? `wf-${Date.now()}`),
        workspaceId: String(event.data.workspaceId ?? "default-workspace"),
        role: "study",
        goal: String(event.data.goal ?? "Execute workflow"),
        automationsEnabled: Boolean(event.data.automationsEnabled ?? true),
        grantedScopes: ["kb:read", "tasks:write"],
        plannedCalls: [
          {
            toolId: "kb.search",
            input: {
              query: String(event.data.goal ?? "study"),
              workspaceId: String(event.data.workspaceId ?? "default-workspace"),
            },
          },
          {
            toolId: "tasks.create",
            input: { title: String(event.data.goal ?? "Review notes"), priority: "medium" },
          },
        ],
      });
    });

    if (agentRun.status === "waiting_approval" && agentRun.pendingApproval) {
      const approvalEvent = await step.waitForEvent("wait-for-user-approval", {
        event: "vsp/approval.decided",
        timeout: "30m",
        match: "data.approvalId",
      });

      if (!approvalEvent || approvalEvent.data.decision !== "approved") {
        return { status: "cancelled", reason: "Approval rejected or timed out." };
      }

      return { status: "succeeded", executedApprovalId: agentRun.pendingApproval.id };
    }

    return { status: agentRun.status, steps: agentRun.stepsUsed };
  }
);

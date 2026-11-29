import {
  getRegisteredTool,
  hasRequiredScopes,
} from "@/services/agents/tool-registry";
import {
  createApprovalRequest,
  type ActionApprovalRecord,
} from "@/services/agents/approval-service";

export type SpecialistRole =
  | "research"
  | "study"
  | "planning"
  | "productivity"
  | "knowledge"
  | "supervisor";

export type AgentRunStatus =
  | "queued"
  | "running"
  | "waiting_approval"
  | "succeeded"
  | "failed"
  | "cancelled"
  | "expired";

export interface AgentStepRecord {
  stepIndex: number;
  toolId?: string;
  summary: string;
  status: "completed" | "waiting_approval" | "failed";
  evidence?: unknown;
}

export interface AgentRunRecord {
  id: string;
  workspaceId: string;
  role: SpecialistRole;
  goal: string;
  status: AgentRunStatus;
  stepsUsed: number;
  maxSteps: number;
  tokensUsed: number;
  maxTokens: number;
  depth: number;
  steps: AgentStepRecord[];
  pendingApproval?: ActionApprovalRecord;
  error?: string;
}

export interface PlannedToolCall {
  toolId: string;
  input: Record<string, unknown>;
}

const MAX_SUPERVISOR_DEPTH = 2;
const MAX_SUPERVISOR_FANOUT = 4;

/**
 * Executes a bounded sequence of typed tool calls for a specialist or supervisor
 * agent, enforcing kill switch, scope grants, Zod schemas, step/token budgets,
 * and pausing on high-risk mutations for payload-bound user approval.
 */
export async function executeBoundedAgentRun(params: {
  runId: string;
  workspaceId: string;
  role: SpecialistRole;
  goal: string;
  automationsEnabled: boolean;
  grantedScopes: string[];
  plannedCalls: PlannedToolCall[];
  maxSteps?: number;
  maxTokens?: number;
  depth?: number;
  now?: Date;
}): Promise<AgentRunRecord> {
  const maxSteps = params.maxSteps ?? 6;
  const maxTokens = params.maxTokens ?? 8000;
  const depth = params.depth ?? 0;

  if (!params.automationsEnabled) {
    return {
      id: params.runId,
      workspaceId: params.workspaceId,
      role: params.role,
      goal: params.goal,
      status: "cancelled",
      stepsUsed: 0,
      maxSteps,
      tokensUsed: 0,
      maxTokens,
      depth,
      steps: [],
      error: "Workspace automation kill switch is active.",
    };
  }

  if (depth > MAX_SUPERVISOR_DEPTH) {
    return {
      id: params.runId,
      workspaceId: params.workspaceId,
      role: params.role,
      goal: params.goal,
      status: "failed",
      stepsUsed: 0,
      maxSteps,
      tokensUsed: 0,
      maxTokens,
      depth,
      steps: [],
      error: `Supervisor recursion depth exceeded (${MAX_SUPERVISOR_DEPTH}).`,
    };
  }

  const steps: AgentStepRecord[] = [];
  let tokensUsed = 0;

  for (let i = 0; i < params.plannedCalls.length; i += 1) {
    if (i >= maxSteps) {
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "failed",
        stepsUsed: i,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        error: `Step budget exhausted (${maxSteps}).`,
      };
    }

    const call = params.plannedCalls[i];
    const tool = getRegisteredTool(call.toolId);
    if (!tool) {
      steps.push({
        stepIndex: i,
        toolId: call.toolId,
        summary: `Rejected unregistered/hallucinated tool "${call.toolId}".`,
        status: "failed",
      });
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "failed",
        stepsUsed: i + 1,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        error: `Tool "${call.toolId}" is not in the central registry.`,
      };
    }

    if (!hasRequiredScopes(params.grantedScopes, tool.requiredScopes)) {
      steps.push({
        stepIndex: i,
        toolId: call.toolId,
        summary: `Permission denied for "${call.toolId}" (missing ${tool.requiredScopes.join(", ")}).`,
        status: "failed",
      });
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "failed",
        stepsUsed: i + 1,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        error: `Missing required scope(s): ${tool.requiredScopes.join(", ")}`,
      };
    }

    const parsed = tool.inputSchema.safeParse(call.input);
    if (!parsed.success) {
      steps.push({
        stepIndex: i,
        toolId: call.toolId,
        summary: `Schema validation failed for "${call.toolId}".`,
        status: "failed",
        evidence: parsed.error.flatten(),
      });
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "failed",
        stepsUsed: i + 1,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        error: "Tool input failed Zod validation.",
      };
    }

    tokensUsed += 400;
    if (tokensUsed > maxTokens) {
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "failed",
        stepsUsed: i,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        error: `Token budget exceeded (${maxTokens}).`,
      };
    }

    if (tool.riskLevel === "high_write") {
      const approval = createApprovalRequest({
        id: `apr-${params.runId}-${i}`,
        runId: params.runId,
        toolId: tool.id,
        payload: parsed.data as Record<string, unknown>,
        now: params.now,
      });
      steps.push({
        stepIndex: i,
        toolId: tool.id,
        summary: `Paused for user approval before executing "${tool.id}".`,
        status: "waiting_approval",
        evidence: { approvalId: approval.id, payloadHash: approval.payloadHash },
      });
      return {
        id: params.runId,
        workspaceId: params.workspaceId,
        role: params.role,
        goal: params.goal,
        status: "waiting_approval",
        stepsUsed: i + 1,
        maxSteps,
        tokensUsed,
        maxTokens,
        depth,
        steps,
        pendingApproval: approval,
      };
    }

    const output = await tool.execute(parsed.data);
    steps.push({
      stepIndex: i,
      toolId: tool.id,
      summary: `Executed "${tool.id}" successfully.`,
      status: "completed",
      evidence: output,
    });
  }

  return {
    id: params.runId,
    workspaceId: params.workspaceId,
    role: params.role,
    goal: params.goal,
    status: "succeeded",
    stepsUsed: steps.length,
    maxSteps,
    tokensUsed,
    maxTokens,
    depth,
    steps,
  };
}

/**
 * Bounded multi-agent supervisor: splits a goal across specialist roles without
 * ever granting a specialist more scopes than the supervisor holds.
 */
export async function delegateSupervisorSubtasks(params: {
  supervisorRunId: string;
  workspaceId: string;
  automationsEnabled: boolean;
  supervisorScopes: string[];
  subtasks: Array<{
    role: Exclude<SpecialistRole, "supervisor">;
    goal: string;
    scopedDownTo: string[];
    plannedCalls: PlannedToolCall[];
  }>;
  depth?: number;
}): Promise<{ ok: true; childRuns: AgentRunRecord[] } | { ok: false; reason: string }> {
  const depth = (params.depth ?? 0) + 1;
  if (depth > MAX_SUPERVISOR_DEPTH) {
    return { ok: false, reason: "Maximum supervisor delegation depth exceeded." };
  }
  if (params.subtasks.length > MAX_SUPERVISOR_FANOUT) {
    return {
      ok: false,
      reason: `Supervisor fan-out (${params.subtasks.length}) exceeds limit (${MAX_SUPERVISOR_FANOUT}).`,
    };
  }

  const supervisorSet = new Set(params.supervisorScopes);
  const childRuns: AgentRunRecord[] = [];

  for (let idx = 0; idx < params.subtasks.length; idx += 1) {
    const sub = params.subtasks[idx];
    // Intersect specialist scopes with supervisor scopes so no agent can escalate privilege
    const inheritedScopes = sub.scopedDownTo.filter((s) => supervisorSet.has(s));
    const result = await executeBoundedAgentRun({
      runId: `${params.supervisorRunId}-sub-${idx}`,
      workspaceId: params.workspaceId,
      role: sub.role,
      goal: sub.goal,
      automationsEnabled: params.automationsEnabled,
      grantedScopes: inheritedScopes,
      plannedCalls: sub.plannedCalls,
      depth,
    });
    childRuns.push(result);
  }

  return { ok: true, childRuns };
}

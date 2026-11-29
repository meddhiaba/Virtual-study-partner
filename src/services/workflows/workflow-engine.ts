export type WorkflowNodeType = "trigger" | "condition" | "action" | "delay" | "approval";

export interface WorkflowNode {
  id: string;
  type: WorkflowNodeType;
  label: string;
  config?: Record<string, unknown>;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
}

export interface WorkflowGraph {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

/**
 * Validates that a workflow graph has at least one trigger, valid node references,
 * and contains zero cycles (strict DAG).
 */
export function validateWorkflowDag(graph: WorkflowGraph): {
  valid: boolean;
  errors: string[];
  executionOrder: string[];
} {
  const errors: string[] = [];
  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const triggers = graph.nodes.filter((n) => n.type === "trigger");

  if (triggers.length === 0) {
    errors.push("Workflow must include at least one trigger node.");
  }

  const inDegree = new Map<string, number>();
  const adj = new Map<string, string[]>();
  for (const node of graph.nodes) {
    inDegree.set(node.id, 0);
    adj.set(node.id, []);
  }

  for (const edge of graph.edges) {
    if (!nodeMap.has(edge.source) || !nodeMap.has(edge.target)) {
      errors.push(`Edge ${edge.id} references an unknown node.`);
      continue;
    }
    if (edge.source === edge.target) {
      errors.push(`Self-loop detected on node ${edge.source}.`);
      continue;
    }
    adj.get(edge.source)?.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
  }

  // Kahn's topological sort for cycle detection
  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const executionOrder: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift()!;
    executionOrder.push(current);
    for (const next of adj.get(current) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 1) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) queue.push(next);
    }
  }

  if (executionOrder.length !== graph.nodes.length) {
    errors.push("Workflow graph contains a cycle; cyclic workflows cannot be published.");
  }

  return {
    valid: errors.length === 0,
    errors,
    executionOrder: errors.length === 0 ? executionOrder : [],
  };
}

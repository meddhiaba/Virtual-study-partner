"use client";

import { useState } from "react";
import { ReactFlow, Background, Controls, type Node, type Edge } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Workflow, Play, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { validateWorkflowDag, type WorkflowGraph } from "@/services/workflows/workflow-engine";

const INITIAL_GRAPH: WorkflowGraph = {
  nodes: [
    { id: "n1", type: "trigger", label: "Trigger: New Course Document" },
    { id: "n2", type: "action", label: "Action: Extract & Summarize" },
    { id: "n3", type: "action", label: "Action: Propose Flashcards" },
    { id: "n4", type: "approval", label: "Approval: Review Deck" },
    { id: "n5", type: "action", label: "Action: Save to Knowledge Base" },
  ],
  edges: [
    { id: "e1-2", source: "n1", target: "n2" },
    { id: "e2-3", source: "n2", target: "n3" },
    { id: "e3-4", source: "n3", target: "n4" },
    { id: "e4-5", source: "n4", target: "n5" },
  ],
};

export function WorkflowStudioView() {
  const [graph, setGraph] = useState<WorkflowGraph>(INITIAL_GRAPH);
  const [dryRunOrder, setDryRunOrder] = useState<string[] | null>(null);
  const [publishedVersion, setPublishedVersion] = useState<number>(1);

  const validation = validateWorkflowDag(graph);

  const rfNodes: Node[] = graph.nodes.map((n, idx) => ({
    id: n.id,
    position: { x: 40 + idx * 210, y: 80 + (idx % 2) * 40 },
    data: { label: n.label },
  }));

  const rfEdges: Edge[] = graph.edges.map((e) => ({
    id: e.id,
    source: e.source,
    target: e.target,
    animated: true,
  }));

  const handleDryRun = () => {
    const res = validateWorkflowDag(graph);
    if (!res.valid) {
      toast.error(res.errors[0]);
      setDryRunOrder(null);
      return;
    }
    setDryRunOrder(res.executionOrder);
    toast.success(`Dry-run validated ${res.executionOrder.length} DAG steps`);
  };

  const handlePublish = () => {
    if (!validation.valid) {
      toast.error("Cannot publish invalid or cyclic workflow");
      return;
    }
    setPublishedVersion((v) => v + 1);
    toast.success(`Published workflow v${publishedVersion + 1} for Inngest durable execution`);
  };

  const handleToggleCycleTest = () => {
    const hasCycle = graph.edges.some((e) => e.id === "e5-1-cycle");
    if (hasCycle) {
      setGraph({ ...graph, edges: graph.edges.filter((e) => e.id !== "e5-1-cycle") });
      toast.info("Removed test cycle");
    } else {
      setGraph({
        ...graph,
        edges: [...graph.edges, { id: "e5-1-cycle", source: "n5", target: "n1" }],
      });
      toast.warning("Added cycle edge to demonstrate DAG guard");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <Workflow className="size-6 text-primary" />
            Visual Workflow Automation
          </h1>
          <p className="text-sm text-muted-foreground">
            DAG workflow designer backed by Inngest durable execution, idempotency keys, and approval nodes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">v{publishedVersion}</Badge>
          <Button variant="outline" size="sm" onClick={handleToggleCycleTest}>
            Toggle Cycle Check
          </Button>
          <Button variant="outline" size="sm" onClick={handleDryRun}>
            <Play className="size-4 mr-1" /> Dry Run
          </Button>
          <Button size="sm" onClick={handlePublish} disabled={!validation.valid}>
            Publish
          </Button>
        </div>
      </div>

      {!validation.valid && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive flex items-center gap-2">
          <AlertTriangle className="size-4 shrink-0" />
          <span>{validation.errors.join(" ")}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Workflow Canvas (DAG)</CardTitle>
          <CardDescription>
            Example pipeline: New Course Document → Extract & Summarize → Propose Flashcards → Approval → Save
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[360px] w-full rounded-xl border border-border overflow-hidden bg-background">
            <ReactFlow nodes={rfNodes} edges={rfEdges} fitView>
              <Background />
              <Controls />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      {dryRunOrder && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-500" />
              Dry-Run Topological Execution Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {dryRunOrder.map((nodeId, idx) => {
              const node = graph.nodes.find((n) => n.id === nodeId);
              return (
                <Badge key={nodeId} variant="secondary">
                  {idx + 1}. {node?.label ?? nodeId}
                </Badge>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

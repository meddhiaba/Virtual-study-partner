"use client";

import { useCallback, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  addEdge,
  useEdgesState,
  useNodesState,
  type Connection,
  type Node,
  type Edge,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Plus, Download, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { validateMermaidSyntax } from "@/lib/security/url-guard";

const INITIAL_NODES: Node[] = [
  { id: "1", position: { x: 220, y: 60 }, data: { label: "Core Topic" } },
  { id: "2", position: { x: 80, y: 180 }, data: { label: "Key Concept A" } },
  { id: "3", position: { x: 360, y: 180 }, data: { label: "Key Concept B" } },
];

const INITIAL_EDGES: Edge[] = [
  { id: "e1-2", source: "1", target: "2" },
  { id: "e1-3", source: "1", target: "3" },
];

export default function VisualsPage() {
  const [nodes, setNodes, onNodesChange] = useNodesState(INITIAL_NODES);
  const [edges, setEdges, onEdgesChange] = useEdgesState(INITIAL_EDGES);
  const [nodeLabel, setNodeLabel] = useState("");
  const [mermaidSrc, setMermaidSrc] = useState(
    "flowchart TD\n  Topic[Core Topic] --> A[Concept A]\n  Topic --> B[Concept B]"
  );

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const addNode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nodeLabel.trim()) return;
    const id = String(nodes.length + 1);
    setNodes((nds) => [
      ...nds,
      {
        id,
        position: { x: 120 + (nodes.length % 4) * 100, y: 260 },
        data: { label: nodeLabel.trim() },
      },
    ]);
    setNodeLabel("");
  };

  const exportGraphJson = () => {
    const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vsp-knowledge-graph.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const mermaidValidation = validateMermaidSyntax(mermaidSrc);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Mind Maps, Knowledge Graphs &amp; Diagrams
        </h1>
        <p className="text-sm text-muted-foreground">
          Interactive React Flow knowledge graphs and validated Mermaid diagrams.
        </p>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3">
          <CardTitle className="text-base">Interactive Knowledge Graph</CardTitle>
          <div className="flex flex-wrap gap-2">
            <form onSubmit={addNode} className="flex gap-2">
              <Input
                value={nodeLabel}
                onChange={(e) => setNodeLabel(e.target.value)}
                placeholder="New node label..."
                className="h-8 w-44 text-xs"
              />
              <Button type="submit" size="sm" className="gap-1">
                <Plus className="h-3.5 w-3.5" />
                Node
              </Button>
            </form>
            <Button variant="outline" size="sm" onClick={exportGraphJson} className="gap-1">
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-[380px] w-full rounded-lg border border-border overflow-hidden">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              fitView
            >
              <Background />
              <Controls />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="text-base">Mermaid Diagram Editor</CardTitle>
          {mermaidValidation.valid ? (
            <span className="inline-flex items-center gap-1 text-xs text-success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Valid syntax
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-xs text-error">
              <AlertCircle className="h-3.5 w-3.5" />
              {mermaidValidation.error}
            </span>
          )}
        </CardHeader>
        <CardContent>
          <textarea
            value={mermaidSrc}
            onChange={(e) => setMermaidSrc(e.target.value)}
            className="min-h-[160px] w-full rounded-lg border border-border bg-background p-3 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </CardContent>
      </Card>
    </div>
  );
}

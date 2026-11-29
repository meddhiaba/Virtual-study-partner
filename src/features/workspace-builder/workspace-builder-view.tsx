"use client";

import { useState } from "react";
import { Wand2, CheckCircle2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  generateWorkspaceBlueprint,
  type WorkspaceBlueprint,
} from "@/services/workspace-builder/builder-service";

export function WorkspaceBuilderView() {
  const [prompt, setPrompt] = useState("");
  const [preview, setPreview] = useState<WorkspaceBlueprint | null>(null);
  const [applied, setApplied] = useState<WorkspaceBlueprint | null>(null);

  const handleGeneratePreview = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const bp = generateWorkspaceBlueprint(prompt);
      setPreview(bp);
      toast.success("Blueprint preview generated — review before applying");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Invalid blueprint prompt");
    }
  };

  const handleConfirmApply = () => {
    if (!preview) return;
    setApplied(preview);
    setPreview(null);
    toast.success(`Workspace "${applied?.name ?? preview.name}" created atomically`);
  };

  const handleUndo = () => {
    setApplied(null);
    toast.info("Workspace blueprint rolled back");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Wand2 className="size-6 text-primary" />
          AI Workspace Builder
        </h1>
        <p className="text-sm text-muted-foreground">
          Translate natural-language goals into a validated JSON workspace blueprint with preview and undo.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Describe Your Ideal Workspace</CardTitle>
          <CardDescription>Generates modules, projects, courses, goals, and habits without executable code.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGeneratePreview} className="flex flex-col gap-3 sm:flex-row">
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., Medical school anatomy prep with daily flashcards and study goals"
              aria-label="Workspace builder prompt"
              className="flex-1"
            />
            <Button type="submit">Preview Blueprint</Button>
          </form>
        </CardContent>
      </Card>

      {preview && (
        <Card className="border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Blueprint Preview: {preview.name}</CardTitle>
              <CardDescription>Persona: {preview.persona} • {preview.modules.length} modules</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={handleConfirmApply}>
                <CheckCircle2 className="size-4 mr-1" /> Confirm & Create
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setPreview(null)}>
                Discard
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-1.5">
              {preview.modules.map((m) => (
                <Badge key={m} variant="secondary">{m}</Badge>
              ))}
            </div>
            <p><strong>Project:</strong> {preview.projects[0]?.title} ({preview.projects[0]?.tasks.length} tasks)</p>
            <p><strong>Course:</strong> {preview.courses[0]?.title}</p>
            <p><strong>Goal:</strong> {preview.goals[0]?.title}</p>
            <p><strong>Habit:</strong> {preview.habits[0]?.title}</p>
          </CardContent>
        </Card>
      )}

      {applied && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Active Blueprint: {applied.name}</CardTitle>
              <CardDescription>Created via validated schema ({applied.id})</CardDescription>
            </div>
            <Button size="sm" variant="outline" onClick={handleUndo}>
              <RotateCcw className="size-3.5 mr-1" /> Undo Creation
            </Button>
          </CardHeader>
        </Card>
      )}
    </div>
  );
}

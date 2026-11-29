"use client";

import { useState } from "react";
import { BrainCircuit, Download, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  createMemoryItem,
  deleteMemoryWithPropagation,
  listActiveMemoriesForPrincipal,
  type MemoryItem,
} from "@/services/memory/memory-service";

const USER_ID = "local-user";
const WORKSPACE_ID = "default-workspace";
const EMPTY_MEMORIES: MemoryItem[] = [];

export function MemoryManagerView() {
  const [optInEnabled, setOptInEnabled] = useState(true);
  const [items, setItems] = usePersistentState<MemoryItem[]>("vsp_long_term_memory", EMPTY_MEMORIES);
  const [category, setCategory] = useState<MemoryItem["category"]>("preference");
  const [content, setContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState("");

  const activeItems = listActiveMemoriesForPrincipal(items, USER_ID, WORKSPACE_ID);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = createMemoryItem({
        id: `mem-${Date.now()}`,
        workspaceId: WORKSPACE_ID,
        userId: USER_ID,
        optInEnabled,
        category,
        content,
        sourceType: "manual",
      });
      setItems([created, ...items]);
      setContent("");
      toast.success("Memory saved with provenance");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save memory");
    }
  };

  const handleSaveEdit = (id: string) => {
    if (!editDraft.trim()) return;
    setItems(
      items.map((item) =>
        item.id === id
          ? { ...item, content: editDraft.trim(), updatedAt: new Date().toISOString() }
          : item
      )
    );
    setEditingId(null);
    toast.success("Memory updated");
  };

  const handleDelete = (id: string) => {
    setItems(deleteMemoryWithPropagation(items, id, USER_ID));
    toast.success("Memory deleted and invalidated");
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(activeItems, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "vsp-memory-export.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Memory exported");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <BrainCircuit className="size-6 text-primary" />
            Long-Term AI Memory
          </h1>
          <p className="text-sm text-muted-foreground">
            Opt-in workspace memory with provenance, secret filtering, export, and instant deletion.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={optInEnabled ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setOptInEnabled(!optInEnabled);
              toast.info(!optInEnabled ? "Memory enabled" : "Memory paused");
            }}
          >
            <ShieldCheck className="size-4 mr-1.5" />
            {optInEnabled ? "Memory Enabled" : "Memory Disabled"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport} disabled={activeItems.length === 0}>
            <Download className="size-4 mr-1.5" /> Export JSON
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Add Remembered Fact or Preference</CardTitle>
          <CardDescription>
            Credentials and tokens are automatically blocked. Stored facts remain scoped to your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="flex flex-col gap-3 sm:flex-row">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as MemoryItem["category"])}
              aria-label="Memory category"
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="preference">Preference</option>
              <option value="goal">Goal</option>
              <option value="study_fact">Study Fact</option>
              <option value="context">Context</option>
            </select>
            <Input
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="e.g., I prefer 45-minute morning study blocks and concise bullet summaries."
              aria-label="Memory content"
              disabled={!optInEnabled}
              className="flex-1"
            />
            <Button type="submit" disabled={!optInEnabled}>
              <Plus className="size-4 mr-1.5" /> Save Memory
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Stored Memories ({activeItems.length})</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {activeItems.length === 0 ? (
            <p className="text-sm text-muted-foreground">No active memories stored yet.</p>
          ) : (
            activeItems.map((item) => (
              <div key={item.id} className="rounded-xl border border-border p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">{item.category}</Badge>
                    <Badge variant="secondary">Source: {item.provenance.sourceType}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    {editingId === item.id ? (
                      <Button size="sm" onClick={() => handleSaveEdit(item.id)}>Save</Button>
                    ) : (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingId(item.id);
                          setEditDraft(item.content);
                        }}
                      >
                        Edit
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(item.id)} aria-label="Delete memory">
                      <Trash2 className="size-4 text-destructive" />
                    </Button>
                  </div>
                </div>
                {editingId === item.id ? (
                  <Input
                    value={editDraft}
                    onChange={(e) => setEditDraft(e.target.value)}
                    aria-label="Edit memory content"
                  />
                ) : (
                  <p className="text-sm">{item.content}</p>
                )}
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

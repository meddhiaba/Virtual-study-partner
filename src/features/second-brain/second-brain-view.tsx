"use client";

import { useState } from "react";
import { Lightbulb, Link2, Check, X, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  approveKnowledgeLink,
  suggestKnowledgeLinks,
  type CaptureItem,
  type KnowledgeLink,
} from "@/services/second-brain/brain-service";

const WORKSPACE_ID = "default-workspace";
const EMPTY_CAPTURES: CaptureItem[] = [];
const EMPTY_LINKS: KnowledgeLink[] = [];

export function SecondBrainView() {
  const [captures, setCaptures] = usePersistentState<CaptureItem[]>("vsp_brain_captures", EMPTY_CAPTURES);
  const [links, setLinks] = usePersistentState<KnowledgeLink[]>("vsp_brain_links", EMPTY_LINKS);
  const [captureText, setCaptureText] = useState("");
  const [captureTag, setCaptureTag] = useState("");

  const handleCapture = (e: React.FormEvent) => {
    e.preventDefault();
    if (!captureText.trim()) return;
    const newCapture: CaptureItem = {
      id: `cap-${Date.now()}`,
      workspaceId: WORKSPACE_ID,
      content: captureText.trim(),
      tags: captureTag
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      createdAt: new Date().toISOString(),
    };
    setCaptures([newCapture, ...captures]);

    const suggested = suggestKnowledgeLinks({
      workspaceId: WORKSPACE_ID,
      source: {
        id: newCapture.id,
        kind: "capture",
        title: newCapture.content.slice(0, 48),
        text: newCapture.content,
      },
      candidates: captures.map((c) => ({
        id: c.id,
        kind: "note",
        title: c.content.slice(0, 48),
        text: c.content,
      })),
    });

    if (suggested.length > 0) {
      setLinks([...suggested, ...links]);
      toast.success(`Captured & suggested ${suggested.length} knowledge link(s)`);
    } else {
      toast.success("Added to daily capture inbox");
    }
    setCaptureText("");
    setCaptureTag("");
  };

  const handleApprove = (id: string) => {
    setLinks(links.map((l) => (l.id === id ? approveKnowledgeLink(l) : l)));
    toast.success("Link approved");
  };

  const handleDismiss = (id: string) => {
    setLinks(links.filter((l) => l.id !== id));
    toast.info("Suggested link dismissed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Lightbulb className="size-6 text-primary" />
          AI Second Brain
        </h1>
        <p className="text-sm text-muted-foreground">
          Daily capture inbox, backlinks, and editable suggested connections (inferred links are never silently merged).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Daily Capture Inbox</CardTitle>
          <CardDescription>Quickly capture ideas, concepts, or reading highlights</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCapture} className="space-y-3">
            <Input
              value={captureText}
              onChange={(e) => setCaptureText(e.target.value)}
              placeholder="Capture a thought, theorem, or project insight..."
              aria-label="Capture thought"
            />
            <div className="flex gap-2">
              <Input
                value={captureTag}
                onChange={(e) => setCaptureTag(e.target.value)}
                placeholder="Tags (comma separated)"
                aria-label="Capture tags"
              />
              <Button type="submit">
                <Plus className="size-4 mr-1.5" /> Capture
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Captures ({captures.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {captures.length === 0 ? (
              <p className="text-sm text-muted-foreground">Inbox is empty.</p>
            ) : (
              captures.map((cap) => (
                <div key={cap.id} className="rounded-xl border border-border p-3 space-y-1.5">
                  <p className="text-sm">{cap.content}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {cap.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-[11px]">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Link2 className="size-4 text-primary" />
              Knowledge Links ({links.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {links.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Add 2+ related captures to generate editable link suggestions.
              </p>
            ) : (
              links.map((link) => (
                <div key={link.id} className="rounded-xl border border-border p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant={link.linkOrigin === "user_approved" ? "default" : "secondary"}>
                      {link.linkOrigin === "user_approved" ? "User Approved" : `Inferred (${Math.round(link.confidence * 100)}%)`}
                    </Badge>
                    <div className="flex gap-1">
                      {link.linkOrigin === "inferred" && (
                        <Button size="sm" variant="ghost" onClick={() => handleApprove(link.id)} aria-label="Approve link">
                          <Check className="size-4 text-emerald-500" />
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => handleDismiss(link.id)} aria-label="Dismiss link">
                        <X className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm font-medium">
                    {link.sourceTitle} → {link.targetTitle}
                  </p>
                  <p className="text-xs text-muted-foreground">{link.rationale}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

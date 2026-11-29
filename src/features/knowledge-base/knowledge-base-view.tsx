"use client";

import { useState } from "react";
import { BookMarked, Search, Plus, Trash2, RefreshCw, FileText } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  ingestKnowledgeSource,
  retrieveAuthorizedCitations,
  deleteKnowledgeSourceWithPropagation,
  type KnowledgeCollection,
  type KnowledgeSource,
} from "@/services/knowledge-base/kb-service";

const WORKSPACE_ID = "default-workspace";

const DEFAULT_COLLECTIONS: KnowledgeCollection[] = [
  {
    id: "col-core",
    workspaceId: WORKSPACE_ID,
    name: "Core Study Materials",
    description: "Authorized notes, syllabi, and reference documents",
    visibility: "workspace",
    createdAt: "2026-11-29T00:00:00.000Z",
  },
];
const EMPTY_SOURCES: KnowledgeSource[] = [];

export function KnowledgeBaseView() {
  const [collections, setCollections] = usePersistentState<KnowledgeCollection[]>(
    "vsp_kb_collections",
    DEFAULT_COLLECTIONS
  );
  const [sources, setSources] = usePersistentState<KnowledgeSource[]>(
    "vsp_kb_sources",
    EMPTY_SOURCES
  );

  const [collectionName, setCollectionName] = useState("");
  const [selectedCollectionId, setSelectedCollectionId] = useState("col-core");
  const [sourceTitle, setSourceTitle] = useState("");
  const [sourceBody, setSourceBody] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!collectionName.trim()) return;
    const created: KnowledgeCollection = {
      id: `col-${Date.now()}`,
      workspaceId: WORKSPACE_ID,
      name: collectionName.trim(),
      description: "Personal knowledge collection",
      visibility: "workspace",
      createdAt: new Date().toISOString(),
    };
    setCollections([created, ...collections]);
    setSelectedCollectionId(created.id);
    setCollectionName("");
    toast.success("Collection created");
  };

  const handleIngestSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceTitle.trim() || !sourceBody.trim()) return;
    const result = ingestKnowledgeSource({
      id: `src-${Date.now()}`,
      collectionId: selectedCollectionId,
      workspaceId: WORKSPACE_ID,
      title: sourceTitle.trim(),
      sourceType: "note",
      rawText: sourceBody.trim(),
      existingSources: sources,
    });
    if (result.deduplicated) {
      toast.info("Duplicate source detected — skipped re-indexing");
      return;
    }
    setSources([result.source, ...sources]);
    setSourceTitle("");
    setSourceBody("");
    toast.success(`Indexed "${result.source.title}" (${result.source.chunks.length} chunks)`);
  };

  const handleReindex = (id: string) => {
    setSources(
      sources.map((s) =>
        s.id === id
          ? { ...s, version: s.version + 1, indexedAt: new Date().toISOString() }
          : s
      )
    );
    toast.success("Source re-indexed");
  };

  const handleDeleteSource = (id: string) => {
    setSources(deleteKnowledgeSourceWithPropagation(sources, id, WORKSPACE_ID));
    if (previewId === id) setPreviewId(null);
    toast.success("Source & derived chunks deleted");
  };

  const citations = searchQuery.trim()
    ? retrieveAuthorizedCitations({
        query: searchQuery,
        workspaceId: WORKSPACE_ID,
        authorizedCollectionIds: collections.map((c) => c.id),
        sources,
        limit: 6,
      })
    : [];

  const previewSource = sources.find((s) => s.id === previewId) ?? null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <BookMarked className="size-6 text-primary" />
            Personal AI Knowledge Base
          </h1>
          <p className="text-sm text-muted-foreground">
            Manage indexed collections, deduplicate sources, and run workspace-scoped hybrid retrieval with citations.
          </p>
        </div>
        <Badge variant="secondary">{sources.length} indexed sources</Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Collections</CardTitle>
            <CardDescription>Scope retrieval by authorized collection</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <form onSubmit={handleCreateCollection} className="flex gap-2">
              <Input
                value={collectionName}
                onChange={(e) => setCollectionName(e.target.value)}
                placeholder="New collection name..."
                aria-label="New collection name"
              />
              <Button type="submit" size="sm">
                <Plus className="size-4" />
              </Button>
            </form>
            <div className="space-y-1.5">
              {collections.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCollectionId(c.id)}
                  className={`w-full text-left rounded-lg px-3 py-2 text-sm border transition-colors ${
                    selectedCollectionId === c.id
                      ? "border-primary bg-primary/10 font-medium"
                      : "border-border hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span>{c.name}</span>
                    <Badge variant="secondary" className="text-[11px]">
                      {c.visibility}
                    </Badge>
                  </div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Ingest Knowledge Source</CardTitle>
            <CardDescription>Chunks & fingerprints content for deduplicated RAG retrieval</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleIngestSource} className="space-y-3">
              <Input
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="Source title (e.g., Operating Systems Ch. 4)"
                aria-label="Source title"
              />
              <textarea
                value={sourceBody}
                onChange={(e) => setSourceBody(e.target.value)}
                placeholder="Paste study notes, lecture summary, or reference excerpt..."
                rows={4}
                aria-label="Source content"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="submit">Index into Collection</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Search className="size-4 text-primary" />
            Hybrid Retrieval & Citations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search your authorized knowledge base..."
            aria-label="Search knowledge base"
          />
          {searchQuery.trim() && citations.length === 0 && (
            <p className="text-sm text-muted-foreground">No matching authorized citations found.</p>
          )}
          {citations.length > 0 && (
            <div className="grid gap-3 md:grid-cols-2">
              {citations.map((cit) => (
                <div key={`${cit.sourceId}-${cit.chunkIndex}`} className="rounded-xl border border-border p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-sm">{cit.sourceTitle}</span>
                    <Badge variant="secondary">Score {cit.score}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-3">{cit.excerpt}</p>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setPreviewId(cit.sourceId)}
                    className="h-7 px-2 text-xs"
                  >
                    <FileText className="size-3.5 mr-1" />
                    Preview Source
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {previewSource && (
        <Card className="border-primary/40">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base">Source Preview: {previewSource.title}</CardTitle>
              <CardDescription>Version {previewSource.version} • {previewSource.chunks.length} chunks</CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setPreviewId(null)}>Close</Button>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            {previewSource.chunks.map((ch) => (
              <p key={ch.chunkIndex} className="rounded-lg bg-muted/40 p-2.5">
                {ch.content}
              </p>
            ))}
          </CardContent>
        </Card>
      )}

      {sources.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Indexed Sources</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {sources.map((src) => (
              <div
                key={src.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2"
              >
                <div>
                  <p className="text-sm font-medium">{src.title}</p>
                  <p className="text-xs text-muted-foreground">
                    v{src.version} • {src.chunks.length} chunks • {src.contentHash}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" onClick={() => handleReindex(src.id)}>
                    <RefreshCw className="size-3.5 mr-1" /> Re-index
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDeleteSource(src.id)} aria-label={`Delete ${src.title}`}>
                    <Trash2 className="size-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

"use client";

import { useState } from "react";
import { FolderOpen, Upload, FileText, Trash2, Pencil, Check, X, Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";

interface DocRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  folder: string;
  createdAt: string;
  previewText?: string;
}

const MAX_BYTES = 50 * 1024 * 1024;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "image/png",
  "image/jpeg",
]);

export default function DocumentsPage() {
  const [docs, setDocs] = usePersistentState<DocRecord[]>("vsp2:documents", []);
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [previewDoc, setPreviewDoc] = useState<DocRecord | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const inferredMime =
      file.type ||
      (file.name.endsWith(".md")
        ? "text/markdown"
        : file.name.endsWith(".txt")
          ? "text/plain"
          : "");

    if (!ALLOWED_MIME.has(inferredMime)) {
      setError(
        `Unsupported file type: ${file.type || "unknown"}. Allowed: PDF, TXT, MD, PNG, JPG.`
      );
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File exceeds 50 MB maximum upload limit.");
      return;
    }

    let previewText: string | undefined;
    if (inferredMime.startsWith("text/")) {
      previewText = (await file.text()).slice(0, 8000);
    }

    const record: DocRecord = {
      id: crypto.randomUUID(),
      name: file.name,
      mimeType: inferredMime,
      sizeBytes: file.size,
      folder: "Root",
      createdAt: new Date().toISOString(),
      previewText,
    };

    setDocs((prev) => [record, ...prev]);
    toast.success(`Uploaded "${file.name}"`);
    e.target.value = "";
  };

  const startEdit = (doc: DocRecord) => {
    setEditingId(doc.id);
    setEditName(doc.name);
  };

  const saveEdit = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) return;
    setDocs((prev) => prev.map((d) => (d.id === id ? { ...d, name: trimmed } : d)));
    setEditingId(null);
    toast.success("Document renamed");
  };

  const deleteDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    if (previewDoc?.id === id) setPreviewDoc(null);
    toast.success("Document deleted");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Personal Document Library</h1>
          <p className="text-sm text-muted-foreground">
            Upload, rename, preview, and manage workspace documents (50 MB max per file).
          </p>
        </div>

        <label className="inline-flex cursor-pointer">
          <input
            type="file"
            className="sr-only"
            accept=".pdf,.txt,.md,.png,.jpg,.jpeg"
            onChange={handleFileChange}
          />
          <span className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-xs hover:bg-primary-hover transition-colors">
            <Upload className="h-4 w-4" />
            Upload Document
          </span>
        </label>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-error/30 bg-error/10 px-4 py-2.5 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Workspace Files</CardTitle>
          <Badge variant="secondary">{docs.length} files</Badge>
        </CardHeader>
        <CardContent>
          {docs.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <FolderOpen className="h-8 w-8 mb-2 opacity-50" />
              No documents uploaded yet. Upload a PDF, Markdown, TXT, or image file.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {docs.map((d) => (
                <li
                  key={d.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                >
                  <div className="flex items-center gap-2 min-w-0 flex-1">
                    <FileText className="h-4 w-4 text-primary shrink-0" />
                    {editingId === d.id ? (
                      <div className="flex items-center gap-1.5 flex-1 max-w-sm">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="h-8 text-xs"
                          aria-label="Rename document"
                        />
                        <Button size="icon" variant="ghost" onClick={() => saveEdit(d.id)} aria-label="Save name">
                          <Check className="h-3.5 w-3.5 text-success" />
                        </Button>
                        <Button size="icon" variant="ghost" onClick={() => setEditingId(null)} aria-label="Cancel rename">
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ) : (
                      <span className="font-medium truncate">{d.name}</span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {(d.sizeBytes / 1024).toFixed(1)} KB
                    </span>
                    {d.previewText && (
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => setPreviewDoc(d)}
                        aria-label={`Preview ${d.name}`}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => startEdit(d)}
                      aria-label={`Rename ${d.name}`}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteDoc(d.id)}
                      aria-label={`Delete ${d.name}`}
                    >
                      <Trash2 className="h-4 w-4 text-error" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {previewDoc && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Preview: {previewDoc.name}</CardTitle>
            <Button size="sm" variant="ghost" onClick={() => setPreviewDoc(null)}>
              Close
            </Button>
          </CardHeader>
          <CardContent>
            <pre className="max-h-72 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-xs whitespace-pre-wrap">
              {previewDoc.previewText}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

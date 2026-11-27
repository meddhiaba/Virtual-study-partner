"use client";

import { useState } from "react";
import { FolderOpen, Upload, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DocRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
}

const MAX_BYTES = 50 * 1024 * 1024; // 50 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "text/plain",
  "text/markdown",
  "image/png",
  "image/jpeg",
]);

export default function DocumentsPage() {
  const [docs, setDocs] = useState<DocRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_MIME.has(file.type)) {
      setError(`Unsupported file type: ${file.type || "unknown"}. Allowed: PDF, TXT, MD, PNG, JPG.`);
      return;
    }
    if (file.size > MAX_BYTES) {
      setError("File exceeds 50 MB maximum upload limit.");
      return;
    }

    setDocs((prev) => [
      {
        id: crypto.randomUUID(),
        name: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
      },
      ...prev,
    ]);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Personal Document Library</h1>
          <p className="text-sm text-muted-foreground">
            Private file storage with MIME/size validation and signed-URL access.
          </p>
        </div>

        <label className="cursor-pointer">
          <input
            type="file"
            className="hidden"
            accept=".pdf,.txt,.md,.png,.jpg,.jpeg"
            onChange={handleFileChange}
          />
          <Button type="button" className="gap-1.5 pointer-events-none">
            <Upload className="h-4 w-4" />
            Upload Document
          </Button>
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
              No documents uploaded yet. Upload a PDF, Markdown, or image file.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {docs.map((d) => (
                <li key={d.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <FileText className="h-4 w-4 text-primary" />
                    {d.name}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {(d.sizeBytes / 1024).toFixed(1)} KB
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

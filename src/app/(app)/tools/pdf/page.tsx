"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { FileStack, Upload, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PdfEntry {
  id: string;
  name: string;
  pageCount: number;
  bytes: Uint8Array;
}

const MAX_BYTES = 50 * 1024 * 1024;

export default function PdfToolsPage() {
  const [pdfs, setPdfs] = useState<PdfEntry[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;

    for (const file of files) {
      if (file.type !== "application/pdf") {
        setError(`Unsupported file "${file.name}". Only PDF files are supported.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setError(`"${file.name}" exceeds the 50 MB limit.`);
        continue;
      }
      const buf = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(buf);
      setPdfs((prev) => [
        ...prev,
        { id: crypto.randomUUID(), name: file.name, pageCount: doc.getPageCount(), bytes: buf },
      ]);
    }
    e.target.value = "";
  };

  const mergeAll = async () => {
    if (pdfs.length < 2) return;
    setBusy(true);
    try {
      const merged = await PDFDocument.create();
      for (const item of pdfs) {
        const src = await PDFDocument.load(item.bytes);
        const copied = await merged.copyPages(src, src.getPageIndices());
        copied.forEach((p) => merged.addPage(p));
      }
      const outBytes = await merged.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "vsp-merged.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">PDF Tools &amp; Utilities</h1>
          <p className="text-sm text-muted-foreground">
            Inspect page counts and merge PDFs locally in your browser (50 MB max per file).
          </p>
        </div>

        <div className="flex gap-2">
          <label className="cursor-pointer">
            <input
              type="file"
              multiple
              accept="application/pdf"
              className="hidden"
              onChange={handleFiles}
            />
            <Button type="button" variant="outline" className="gap-1.5 pointer-events-none">
              <Upload className="h-4 w-4" />
              Add PDFs
            </Button>
          </label>
          <Button
            onClick={mergeAll}
            disabled={pdfs.length < 2 || busy}
            className="gap-1.5"
          >
            <Download className="h-4 w-4" />
            {busy ? "Merging..." : "Merge & Download"}
          </Button>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-error/30 bg-error/10 px-4 py-2.5 text-sm text-error">
          {error}
        </div>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Loaded PDFs</CardTitle>
          <Badge variant="secondary">{pdfs.length} files</Badge>
        </CardHeader>
        <CardContent>
          {pdfs.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <FileStack className="h-8 w-8 mb-2 opacity-50" />
              Add 2 or more PDF files above to merge them.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {pdfs.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span className="font-medium">{p.name}</span>
                  <Badge variant="secondary">{p.pageCount} pages</Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

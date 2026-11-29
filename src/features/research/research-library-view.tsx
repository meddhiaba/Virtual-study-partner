"use client";

import { useState } from "react";
import { BookOpenCheck, Link2, Download, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  buildBidirectionalNoteGraph,
  deduplicateReferences,
  exportReferencesToBibtex,
  validatePortableImport,
  type ScholarlyReference,
} from "@/services/research/knowledge-research-service";

const SAMPLE_REFS: ScholarlyReference[] = [
  {
    id: "r1",
    doi: "10.1037/0033-2909.132.3.354",
    title: "Distributed practice in verbal recall tasks: A review and quantitative synthesis",
    authors: ["Nicholas J. Cepeda", "Harold Pashler"],
    year: 2006,
    venue: "Psychological Bulletin",
    accessStatus: "abstract_only",
  },
  {
    id: "r2",
    doi: "10.1111/j.1745-6916.2006.00012.x",
    title: "Test-Enhanced Learning: Taking Memory Tests Improves Long-Term Retention",
    authors: ["Henry L. Roediger", "Jeffrey D. Karpicke"],
    year: 2006,
    venue: "Psychological Science",
    accessStatus: "open_access",
  },
];

export function ResearchLibraryView() {
  const [noteContent, setNoteContent] = useState(
    "Connect [[Spaced Repetition]] with [[Active Recall]] and check [[Missing Note]]."
  );
  const [importJson, setImportJson] = useState(
    JSON.stringify(
      {
        schemaVersion: "vsp-4.0",
        exportedAt: "2026-11-29T00:00:00Z",
        notes: [{ id: "n1", title: "Spaced Repetition", content: "FSRS notes" }],
        tasks: [{ id: "t1", title: "Review Deck", priority: "high" }],
        flashcards: [{ id: "f1", front: "FSRS", back: "Free Spaced Repetition Scheduler" }],
      },
      null,
      2
    )
  );

  const graph = buildBidirectionalNoteGraph([
    { id: "n1", title: "Study Methods", content: noteContent, isAuthorized: true },
    { id: "n2", title: "Spaced Repetition", content: "See [[Study Methods]]", isAuthorized: true },
    { id: "n3", title: "Active Recall", content: "Retrieval practice", isAuthorized: true },
    { id: "n4", title: "Private Secret Note", content: "Hidden", isAuthorized: false },
  ]);

  const { verified } = deduplicateReferences(SAMPLE_REFS);
  const bibtex = exportReferencesToBibtex(verified);

  function handleDryRunImport() {
    const res = validatePortableImport(importJson);
    if (!res.valid) {
      toast.error(res.error ?? "Import validation failed");
      return;
    }
    toast.success(
      `Dry-run valid: ${res.bundle?.notes.length} notes, ${res.bundle?.tasks.length} tasks, ${res.bundle?.flashcards.length} cards`
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Research Library & Knowledge Links</h1>
        <p className="text-sm text-muted-foreground">
          Bidirectional wikilinks, identifier-verified scholarly references with BibTeX export, and portable workspace import/export.
        </p>
      </div>

      {/* E22 Bidirectional Note Linking */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Link2 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Bidirectional Note Linking (E22)</h2>
        </div>
        <textarea
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
          rows={2}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          aria-label="Note content with wikilinks"
        />
        <div className="flex flex-wrap gap-2">
          {graph.forwardLinks.map((l, idx) => (
            <span
              key={idx}
              className={`rounded px-2 py-1 text-xs ${
                l.broken
                  ? "bg-red-500/15 text-red-600 dark:text-red-400"
                  : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              [[{l.label}]] {l.broken ? "(Broken link)" : "(Linked)"}
            </span>
          ))}
        </div>
      </section>

      {/* E24 Academic Research Assistant */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpenCheck className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Scholarly References (E24)</h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              navigator.clipboard?.writeText(bibtex);
              toast.success("Copied BibTeX export");
            }}
          >
            <Download className="h-4 w-4 mr-1" /> Copy BibTeX
          </Button>
        </div>
        <div className="space-y-2">
          {verified.map((r) => (
            <div key={r.id} className="rounded-lg border p-3 text-sm space-y-1">
              <div className="font-medium">{r.title}</div>
              <div className="text-xs text-muted-foreground">
                {r.authors.join(", ")} ({r.year}) · {r.venue} · DOI: {r.doi} ·{" "}
                <span className="uppercase font-semibold">{r.accessStatus}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* E25 Portable Import & Export */}
      <section className="rounded-xl border bg-card p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Upload className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Portable Import / Export Dry-Run (E25)</h2>
        </div>
        <textarea
          value={importJson}
          onChange={(e) => setImportJson(e.target.value)}
          rows={6}
          className="w-full rounded-md border bg-background px-3 py-2 text-xs font-mono"
          aria-label="Portable workspace JSON"
        />
        <Button onClick={handleDryRunImport}>Validate Dry-Run Import</Button>
      </section>
    </div>
  );
}

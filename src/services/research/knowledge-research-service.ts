import { z } from "zod";

/* -------------------------------------------------------------------------- */
/* E22 — Bidirectional Note Linking                                           */
/* -------------------------------------------------------------------------- */

export interface NoteRecord {
  id: string;
  title: string;
  content: string;
  isAuthorized: boolean;
}

export interface ResolvedNoteGraph {
  forwardLinks: Array<{ sourceId: string; targetId: string | null; label: string; broken: boolean }>;
  backlinksByNoteId: Record<string, Array<{ sourceId: string; sourceTitle: string }>>;
}

export function buildBidirectionalNoteGraph(notes: NoteRecord[]): ResolvedNoteGraph {
  const authorizedNotes = notes.filter((n) => n.isAuthorized);
  const titleToNote = new Map<string, NoteRecord>();
  for (const note of authorizedNotes) {
    titleToNote.set(note.title.toLowerCase(), note);
  }

  const forwardLinks: ResolvedNoteGraph["forwardLinks"] = [];
  const backlinksByNoteId: ResolvedNoteGraph["backlinksByNoteId"] = {};

  for (const note of authorizedNotes) {
    const matches = Array.from(note.content.matchAll(/\[\[([^\]]+)\]\]/g));
    for (const match of matches) {
      const label = match[1].trim();
      const target = titleToNote.get(label.toLowerCase()) ?? null;
      forwardLinks.push({
        sourceId: note.id,
        targetId: target?.id ?? null,
        label,
        broken: target === null,
      });
      if (target) {
        backlinksByNoteId[target.id] = backlinksByNoteId[target.id] ?? [];
        backlinksByNoteId[target.id].push({
          sourceId: note.id,
          sourceTitle: note.title,
        });
      }
    }
  }

  return { forwardLinks, backlinksByNoteId };
}

/* -------------------------------------------------------------------------- */
/* E24 — Academic Research Assistant                                          */
/* -------------------------------------------------------------------------- */

export const scholarlyReferenceSchema = z.object({
  id: z.string().min(1),
  doi: z.string().min(3).optional(),
  openalexId: z.string().min(3).optional(),
  title: z.string().min(1),
  authors: z.array(z.string()).min(1),
  year: z.number().int().min(1800).max(2100),
  venue: z.string().min(1),
  accessStatus: z.enum(["open_access", "abstract_only", "restricted"]),
  abstract: z.string().optional(),
});

export type ScholarlyReference = z.infer<typeof scholarlyReferenceSchema>;

export function deduplicateReferences(
  refs: ScholarlyReference[]
): { verified: ScholarlyReference[]; rejectedCount: number } {
  const seen = new Set<string>();
  const verified: ScholarlyReference[] = [];
  let rejectedCount = 0;

  for (const ref of refs) {
    const parsed = scholarlyReferenceSchema.safeParse(ref);
    if (!parsed.success || (!parsed.data.doi && !parsed.data.openalexId)) {
      rejectedCount += 1;
      continue;
    }
    const key = (parsed.data.doi ?? parsed.data.openalexId ?? "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    verified.push(parsed.data);
  }

  return { verified, rejectedCount };
}

export function exportReferencesToBibtex(refs: ScholarlyReference[]): string {
  return refs
    .map((r, idx) => {
      const key = `${r.authors[0]?.split(" ").pop()?.toLowerCase() ?? "ref"}${r.year}_${idx + 1}`;
      return [
        `@article{${key},`,
        `  title = {${r.title}},`,
        `  author = {${r.authors.join(" and ")}},`,
        `  year = {${r.year}},`,
        `  journal = {${r.venue}},`,
        r.doi ? `  doi = {${r.doi}},` : "",
        `  note = {Access: ${r.accessStatus}}`,
        `}`,
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n\n");
}

/* -------------------------------------------------------------------------- */
/* E25 — Advanced Portable Import & Export                                    */
/* -------------------------------------------------------------------------- */

export const portableWorkspaceBundleSchema = z.object({
  schemaVersion: z.literal("vsp-4.0"),
  exportedAt: z.string(),
  notes: z.array(z.object({ id: z.string(), title: z.string(), content: z.string() })),
  tasks: z.array(z.object({ id: z.string(), title: z.string(), priority: z.string() })),
  flashcards: z.array(z.object({ id: z.string(), front: z.string(), back: z.string() })),
});

export type PortableWorkspaceBundle = z.infer<typeof portableWorkspaceBundleSchema>;

export function validatePortableImport(rawJson: string): {
  valid: boolean;
  bundle?: PortableWorkspaceBundle;
  error?: string;
} {
  try {
    const parsed = JSON.parse(rawJson);
    const result = portableWorkspaceBundleSchema.safeParse(parsed);
    if (!result.success) {
      return {
        valid: false,
        error: `Schema validation failed: ${result.error.issues[0]?.message ?? "invalid format"}`,
      };
    }
    return { valid: true, bundle: result.data };
  } catch {
    return { valid: false, error: "Malformed JSON payload" };
  }
}

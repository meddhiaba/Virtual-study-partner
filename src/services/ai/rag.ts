export interface DocumentChunkInput {
  chunkIndex: number;
  pageNumber?: number;
  sectionTitle: string;
  content: string;
}

/**
 * Splits extracted document text into overlapping semantic chunks
 * preserving section/page metadata for RAG citations.
 */
export function chunkDocumentText(
  text: string,
  options: { maxChars?: number; overlapChars?: number; sectionTitle?: string } = {}
): DocumentChunkInput[] {
  const maxChars = options.maxChars ?? 1000;
  const overlapChars = options.overlapChars ?? 150;
  const sectionTitle = options.sectionTitle ?? "Document";
  const cleaned = text.replace(/\r\n/g, "\n").trim();

  if (!cleaned) return [];
  if (cleaned.length <= maxChars) {
    return [{ chunkIndex: 0, sectionTitle, content: cleaned }];
  }

  const chunks: DocumentChunkInput[] = [];
  let start = 0;
  let index = 0;

  while (start < cleaned.length) {
    const end = Math.min(start + maxChars, cleaned.length);
    chunks.push({
      chunkIndex: index,
      sectionTitle,
      content: cleaned.slice(start, end).trim(),
    });
    if (end >= cleaned.length) break;
    start = Math.max(start + 1, end - overlapChars);
    index += 1;
  }

  return chunks;
}

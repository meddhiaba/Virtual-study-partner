const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\./,
];

export function isSafePublicUrl(rawUrl: string): boolean {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return false;
  }

  if (url.protocol !== "https:") return false;

  const host = url.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    return false;
  }

  if (PRIVATE_IPV4_PATTERNS.some((re) => re.test(host))) {
    return false;
  }

  return true;
}

export function parseGitHubRepoUrl(
  rawUrl: string
): { owner: string; repo: string } | null {
  if (!isSafePublicUrl(rawUrl)) return null;
  const url = new URL(rawUrl);
  if (url.hostname.toLowerCase() !== "github.com") return null;

  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length < 2) return null;

  const owner = parts[0];
  const repo = parts[1].replace(/\.git$/, "");
  if (!/^[a-zA-Z0-9_.-]+$/.test(owner) || !/^[a-zA-Z0-9_.-]+$/.test(repo)) {
    return null;
  }

  return { owner, repo };
}

const ALLOWED_MERMAID_HEADERS = [
  "flowchart",
  "graph",
  "sequenceDiagram",
  "mindmap",
  "classDiagram",
  "stateDiagram",
  "erDiagram",
];

export function validateMermaidSyntax(source: string): {
  valid: boolean;
  error?: string;
} {
  const trimmed = source.trim();
  if (!trimmed) {
    return { valid: false, error: "Diagram source cannot be empty." };
  }
  if (/<script|javascript:|onerror=|onload=/i.test(trimmed)) {
    return { valid: false, error: "Unsafe HTML/script content detected." };
  }
  const firstToken = trimmed.split(/\s+/)[0] ?? "";
  if (!ALLOWED_MERMAID_HEADERS.includes(firstToken)) {
    return {
      valid: false,
      error: `Unsupported diagram header "${firstToken}". Expected one of: ${ALLOWED_MERMAID_HEADERS.join(", ")}.`,
    };
  }
  return { valid: true };
}

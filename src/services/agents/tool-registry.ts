import { z } from "zod";

export type ToolRiskLevel = "read" | "low_write" | "high_write";

export interface RegisteredTool<TInput = unknown, TOutput = unknown> {
  id: string;
  description: string;
  riskLevel: ToolRiskLevel;
  requiredScopes: string[];
  estimatedCostUsd: number;
  timeoutMs: number;
  inputSchema: z.ZodType<TInput>;
  outputSchema: z.ZodType<TOutput>;
  execute: (input: TInput) => Promise<TOutput>;
}

const kbSearchInput = z.object({
  query: z.string().min(1).max(300),
  workspaceId: z.string().min(1),
});
const kbSearchOutput = z.object({
  hits: z.array(z.object({ title: z.string(), excerpt: z.string() })),
});

const proposeTaskInput = z.object({
  title: z.string().min(1).max(200),
  dueDate: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});
const proposeTaskOutput = z.object({
  proposed: z.literal(true),
  title: z.string(),
  priority: z.string(),
});

const proposeFlashcardsInput = z.object({
  topic: z.string().min(1).max(160),
  count: z.number().int().min(1).max(20).default(5),
});
const proposeFlashcardsOutput = z.object({
  proposed: z.literal(true),
  topic: z.string(),
  count: z.number().int(),
});

const TOOL_MAP: Record<string, RegisteredTool<unknown, unknown>> = {
  "kb.search": {
    id: "kb.search",
    description: "Search authorized workspace knowledge base sources",
    riskLevel: "read",
    requiredScopes: ["kb:read"],
    estimatedCostUsd: 0,
    timeoutMs: 3000,
    inputSchema: kbSearchInput,
    outputSchema: kbSearchOutput,
    execute: async (input: z.infer<typeof kbSearchInput>) => ({
      hits: [{ title: `Authorized match for "${input.query}"`, excerpt: "Grounded workspace excerpt." }],
    }),
  } as RegisteredTool<unknown, unknown>,
  "tasks.create": {
    id: "tasks.create",
    description: "Create a task in the workspace (requires user approval)",
    riskLevel: "high_write",
    requiredScopes: ["tasks:write"],
    estimatedCostUsd: 0,
    timeoutMs: 3000,
    inputSchema: proposeTaskInput,
    outputSchema: proposeTaskOutput,
    execute: async (input: z.infer<typeof proposeTaskInput>) => ({
      proposed: true as const,
      title: input.title,
      priority: input.priority,
    }),
  } as RegisteredTool<unknown, unknown>,
  "flashcards.generate_deck": {
    id: "flashcards.generate_deck",
    description: "Generate a flashcard deck proposal (requires user approval)",
    riskLevel: "high_write",
    requiredScopes: ["flashcards:write"],
    estimatedCostUsd: 0,
    timeoutMs: 5000,
    inputSchema: proposeFlashcardsInput,
    outputSchema: proposeFlashcardsOutput,
    execute: async (input: z.infer<typeof proposeFlashcardsInput>) => ({
      proposed: true as const,
      topic: input.topic,
      count: input.count,
    }),
  } as RegisteredTool<unknown, unknown>,
};

export function getRegisteredTool(toolId: string): RegisteredTool | null {
  return TOOL_MAP[toolId] ?? null;
}

export function listRegisteredTools(): RegisteredTool[] {
  return Object.values(TOOL_MAP);
}

export function hasRequiredScopes(
  grantedScopes: string[],
  requiredScopes: string[]
): boolean {
  const granted = new Set(grantedScopes);
  return requiredScopes.every((scope) => granted.has(scope));
}

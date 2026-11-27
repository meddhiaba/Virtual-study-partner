import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { parseGitHubRepoUrl } from "@/lib/security/url-guard";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const analyzeSchema = z.object({
  repoUrl: z.string().url(),
});

export async function POST(request: NextRequest) {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const body = await request.json().catch(() => null);
  const parsed = analyzeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid repository URL" }, { status: 400 });
  }

  const repoInfo = parseGitHubRepoUrl(parsed.data.repoUrl);
  if (!repoInfo) {
    return NextResponse.json(
      { error: "Only public https://github.com/<owner>/<repo> URLs are supported." },
      { status: 400 }
    );
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);

    const metaRes = await fetch(
      `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}`,
      {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "VSP-2.0" },
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    if (!metaRes.ok) {
      return NextResponse.json(
        { error: `GitHub API returned ${metaRes.status}` },
        { status: metaRes.status }
      );
    }

    const meta = (await metaRes.json()) as {
      full_name: string;
      description: string | null;
      language: string | null;
      stargazers_count: number;
      default_branch: string;
    };

    const treeRes = await fetch(
      `https://api.github.com/repos/${repoInfo.owner}/${repoInfo.repo}/git/trees/${meta.default_branch}`,
      {
        headers: { Accept: "application/vnd.github+json", "User-Agent": "VSP-2.0" },
      }
    );

    const treeData = treeRes.ok
      ? ((await treeRes.json()) as {
          tree?: Array<{ path: string; type: string }>;
        })
      : { tree: [] };

    const topEntries = (treeData.tree ?? []).slice(0, 30);

    return NextResponse.json({
      repo: meta.full_name,
      description: meta.description,
      language: meta.language,
      stars: meta.stargazers_count,
      defaultBranch: meta.default_branch,
      entries: topEntries,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to analyze repository" },
      { status: 500 }
    );
  }
}

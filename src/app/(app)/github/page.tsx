"use client";

import { useState } from "react";
import { GitBranch, Folder, FileCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface RepoAnalysis {
  repo: string;
  description: string | null;
  language: string | null;
  stars: number;
  defaultBranch: string;
  entries: Array<{ path: string; type: string }>;
}

export default function GitHubVisualizerPage() {
  const [repoUrl, setRepoUrl] = useState(
    "https://github.com/meddhiaba/Virtual-study-partner"
  );
  const [data, setData] = useState<RepoAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const analyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/github/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      const json = (await res.json()) as RepoAnalysis & { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Analysis failed");
      } else {
        setData(json);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">GitHub Repository Visualizer</h1>
        <p className="text-sm text-muted-foreground">
          Static directory &amp; architecture inspection for public GitHub repositories (no code execution).
        </p>
      </div>

      <form onSubmit={analyze} className="flex flex-col sm:flex-row gap-2 max-w-2xl">
        <Input
          value={repoUrl}
          onChange={(e) => setRepoUrl(e.target.value)}
          placeholder="https://github.com/owner/repo"
          aria-label="GitHub repository URL"
        />
        <Button type="submit" disabled={loading} className="gap-1.5 shrink-0">
          <GitBranch className="h-4 w-4" />
          {loading ? "Analyzing..." : "Analyze Repo"}
        </Button>
      </form>

      {error && (
        <div role="alert" className="rounded-lg border border-error/30 bg-error/10 px-4 py-2.5 text-sm text-error">
          {error}
        </div>
      )}

      {data && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <CardTitle>{data.repo}</CardTitle>
              <div className="flex gap-2">
                {data.language && <Badge>{data.language}</Badge>}
                <Badge variant="secondary">{data.defaultBranch}</Badge>
              </div>
            </div>
            {data.description && (
              <p className="text-sm text-muted-foreground">{data.description}</p>
            )}
          </CardHeader>
          <CardContent>
            <ul className="grid gap-1.5 sm:grid-cols-2 md:grid-cols-3 text-xs font-mono">
              {data.entries.map((entry) => (
                <li
                  key={entry.path}
                  className="flex items-center gap-2 rounded border border-border px-2.5 py-1.5"
                >
                  {entry.type === "tree" ? (
                    <Folder className="h-3.5 w-3.5 text-primary shrink-0" />
                  ) : (
                    <FileCode className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  )}
                  <span className="truncate">{entry.path}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

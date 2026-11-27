"use client";

import { useState } from "react";
import { Globe, Search, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { isSafePublicUrl } from "@/lib/security/url-guard";

export default function ResearchPage() {
  const [query, setQuery] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [validationMsg, setValidationMsg] = useState<string | null>(null);

  const checkSource = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceUrl.trim()) return;
    if (!isSafePublicUrl(sourceUrl.trim())) {
      setValidationMsg("Blocked: Only public HTTPS URLs are permitted (SSRF guard active).");
    } else {
      setValidationMsg("URL validated as safe public HTTPS source.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Web Research &amp; Sources</h1>
        <p className="text-sm text-muted-foreground">
          Discover learning resources with SSRF-protected source validation and cited summaries.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Source &amp; Query Workspace</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Research topic (e.g. Transformer attention mechanism)..."
              aria-label="Research topic"
            />
            <Button type="button" className="gap-1.5 shrink-0" disabled={!query.trim()}>
              <Search className="h-4 w-4" />
              Prepare Brief
            </Button>
          </div>

          <form onSubmit={checkSource} className="flex gap-2">
            <Input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Validate reference URL (https://...)"
              aria-label="Reference URL"
            />
            <Button type="submit" variant="outline" className="gap-1.5 shrink-0">
              <ShieldCheck className="h-4 w-4" />
              Verify URL
            </Button>
          </form>

          {validationMsg && (
            <p className="text-xs text-muted-foreground flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-primary" />
              {validationMsg}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

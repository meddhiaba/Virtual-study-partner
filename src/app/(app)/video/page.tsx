"use client";

import { useState } from "react";
import { Film, Plus, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface VideoJob {
  id: string;
  topic: string;
  status: "queued" | "cancelled";
}

export default function EducationalVideoPage() {
  const [topic, setTopic] = useState("");
  const [jobs, setJobs] = useState<VideoJob[]>([]);

  const queueJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    setJobs((prev) => [
      { id: crypto.randomUUID(), topic: topic.trim(), status: "queued" },
      ...prev,
    ]);
    setTopic("");
  };

  const cancelJob = (id: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status: "cancelled" } : j))
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">AI Educational Video Studio</h1>
        <p className="text-sm text-muted-foreground">
          Asynchronous slide-based educational scripts, diagrams, and subtitles.
        </p>
      </div>

      <form onSubmit={queueJob} className="flex gap-2 max-w-xl">
        <Input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="Lesson topic (e.g. Binary Search Trees in 3 Minutes)"
          aria-label="Video lesson topic"
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Queue Render
        </Button>
      </form>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Render Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          {jobs.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <Film className="h-8 w-8 mb-2 opacity-50" />
              No video jobs queued yet. Requires Inngest worker for background rendering.
            </div>
          ) : (
            <ul className="divide-y divide-border">
              {jobs.map((j) => (
                <li key={j.id} className="flex items-center justify-between py-3 text-sm">
                  <span className="font-medium">{j.topic}</span>
                  <div className="flex items-center gap-2">
                    <Badge variant={j.status === "cancelled" ? "error" : "secondary"}>
                      {j.status}
                    </Badge>
                    {j.status === "queued" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => cancelJob(j.id)}
                        aria-label="Cancel job"
                      >
                        <XCircle className="h-4 w-4 text-error" />
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

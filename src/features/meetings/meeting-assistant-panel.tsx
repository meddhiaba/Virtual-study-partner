"use client";

import { useState } from "react";
import { FileAudio, ShieldCheck, Trash2, CheckSquare } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  formatTimestamp,
  parseTranscriptWithConsent,
  summarizeMeetingTranscript,
  type MeetingSummaryResult,
  type TranscriptSegment,
} from "@/services/meetings/meeting-intelligence-service";

export function MeetingAssistantPanel() {
  const [consentGranted, setConsentGranted] = useState(false);
  const [rawText, setRawText] = useState("");
  const [segments, setSegments] = useState<TranscriptSegment[]>([]);
  const [summary, setSummary] = useState<MeetingSummaryResult | null>(null);

  const handleProcessTranscript = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const parsed = parseTranscriptWithConsent({ consentGranted, rawTranscript: rawText });
      setSegments(parsed);
      setSummary(summarizeMeetingTranscript(parsed));
      toast.success(`Processed ${parsed.length} timestamped transcript segment(s)`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Consent required");
    }
  };

  const handleApproveAction = (actionId: string) => {
    if (!summary) return;
    setSummary({
      ...summary,
      proposedActions: summary.proposedActions.map((a) =>
        a.id === actionId ? { ...a, approved: true } : a
      ),
    });
    toast.success("Action item approved for task creation");
  };

  const handleDeleteTranscript = () => {
    setSegments([]);
    setSummary(null);
    setRawText("");
    toast.info("Transcript and summary deleted");
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <FileAudio className="size-4 text-primary" />
              AI Meeting Assistant (Consent-Gated)
            </CardTitle>
            <CardDescription>
              Participant consent is required before transcription. Paste a transcript or use live captions.
            </CardDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant={consentGranted ? "default" : "outline"}
            onClick={() => setConsentGranted(!consentGranted)}
          >
            <ShieldCheck className="size-4 mr-1.5" />
            {consentGranted ? "Consent Recorded" : "Grant Participant Consent"}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleProcessTranscript} className="space-y-3">
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={4}
            placeholder="[00:15] Alice: We agreed to finalize the literature review by Friday.&#10;[01:05] Bob: Action: Create flashcards for Chapter 3."
            aria-label="Meeting transcript input"
            className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={!consentGranted || !rawText.trim()}>
              Generate Summary & Action Items
            </Button>
            {segments.length > 0 && (
              <Button type="button" variant="ghost" onClick={handleDeleteTranscript}>
                <Trash2 className="size-4 mr-1 text-destructive" /> Delete Transcript
              </Button>
            )}
          </div>
        </form>

        {summary && (
          <div className="space-y-3 rounded-xl border border-border p-4">
            <p className="text-sm font-medium">{summary.summary}</p>
            {summary.decisions.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase text-muted-foreground">Decisions</p>
                {summary.decisions.map((d, i) => (
                  <p key={i} className="text-sm">{d}</p>
                ))}
              </div>
            )}
            {summary.proposedActions.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase text-muted-foreground">
                  Proposed Action Items (Review Required)
                </p>
                {summary.proposedActions.map((act) => (
                  <div key={act.id} className="flex items-center justify-between gap-2 rounded-lg bg-muted/40 px-3 py-2">
                    <div className="text-sm">
                      <Badge variant="secondary" className="mr-2">{act.timestampLabel}</Badge>
                      {act.title}
                    </div>
                    <Button
                      size="sm"
                      variant={act.approved ? "secondary" : "outline"}
                      disabled={act.approved}
                      onClick={() => handleApproveAction(act.id)}
                    >
                      <CheckSquare className="size-3.5 mr-1" />
                      {act.approved ? "Approved" : "Approve Task"}
                    </Button>
                  </div>
                ))}
              </div>
            )}
            <div className="space-y-1 pt-2 border-t border-border">
              <p className="text-xs font-semibold uppercase text-muted-foreground">Timestamped Evidence</p>
              {segments.map((seg) => (
                <p key={seg.id} className="text-xs text-muted-foreground">
                  [{formatTimestamp(seg.timestampSec)}] <strong>{seg.speaker}:</strong> {seg.text}
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

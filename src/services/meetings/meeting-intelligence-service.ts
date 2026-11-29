export interface TranscriptSegment {
  id: string;
  speaker: string;
  timestampSec: number;
  text: string;
}

export interface ProposedMeetingAction {
  id: string;
  title: string;
  evidenceSegmentId: string;
  timestampLabel: string;
  approved: boolean;
}

export interface MeetingSummaryResult {
  summary: string;
  decisions: string[];
  proposedActions: ProposedMeetingAction[];
}

export function formatTimestamp(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/**
 * Parses a pasted or uploaded transcript into timestamped segments,
 * strictly enforcing participant consent before processing.
 */
export function parseTranscriptWithConsent(params: {
  consentGranted: boolean;
  rawTranscript: string;
}): TranscriptSegment[] {
  if (!params.consentGranted) {
    throw new Error("Participant consent is required before recording or transcribing a meeting.");
  }
  const lines = params.rawTranscript
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((line, idx) => {
    const match = line.match(/^\[?(\d{1,2}):(\d{2})\]?\s*([^:]+):\s*(.+)$/);
    if (match) {
      const timestampSec = Number(match[1]) * 60 + Number(match[2]);
      return {
        id: `seg-${idx + 1}`,
        speaker: match[3].trim(),
        timestampSec,
        text: match[4].trim(),
      };
    }
    return {
      id: `seg-${idx + 1}`,
      speaker: "Participant",
      timestampSec: idx * 15,
      text: line,
    };
  });
}

export function summarizeMeetingTranscript(segments: TranscriptSegment[]): MeetingSummaryResult {
  if (segments.length === 0) {
    return { summary: "No transcript segments recorded.", decisions: [], proposedActions: [] };
  }

  const decisions: string[] = [];
  const proposedActions: ProposedMeetingAction[] = [];

  for (const seg of segments) {
    const lower = seg.text.toLowerCase();
    if (lower.includes("decided") || lower.includes("agreed") || lower.includes("confirmed")) {
      decisions.push(`[${formatTimestamp(seg.timestampSec)}] ${seg.text}`);
    }
    if (
      lower.includes("action:") ||
      lower.includes("todo") ||
      lower.includes("will ") ||
      lower.includes("next step")
    ) {
      proposedActions.push({
        id: `act-${seg.id}`,
        title: seg.text,
        evidenceSegmentId: seg.id,
        timestampLabel: formatTimestamp(seg.timestampSec),
        approved: false,
      });
    }
  }

  const summary = `Captured ${segments.length} transcript segment(s) across ${
    new Set(segments.map((s) => s.speaker)).size
  } speaker(s).`;

  return { summary, decisions, proposedActions };
}

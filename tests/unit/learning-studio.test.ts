import { describe, expect, it } from "vitest";
import { buildArtifactCacheKey } from "@/services/learning-studio/artifact-pipeline";
import {
  generatePodcastDraft,
  canStartLectureRecording,
  buildLectureSegments,
  generatePresentationDraft,
  exportPresentationToPptxBuffer,
  generateCheatSheetDraft,
  buildSocraticResponse,
  processHomeworkScan,
  evaluateEssayWithRubric,
} from "@/services/learning-studio/studio-engines";

const SAMPLE_TEXT =
  "Spaced repetition strengthens memory stability over time. Active recall outperforms passive reading in retention tests. FSRS models stability and difficulty after each review.";

describe("Phase 15 — Learning Studio (E01-E08)", () => {
  it("isolates artifact cache keys by user, workspace, and locale", () => {
    const a = buildArtifactCacheKey({
      workspaceId: "ws-1",
      userId: "user-a",
      artifactType: "podcast",
      sourceText: SAMPLE_TEXT,
      locale: "en",
    });
    const b = buildArtifactCacheKey({
      workspaceId: "ws-1",
      userId: "user-b",
      artifactType: "podcast",
      sourceText: SAMPLE_TEXT,
      locale: "en",
    });
    expect(a.contentHash).toBe(b.contentHash);
    expect(a.scopedKey).not.toBe(b.scopedKey);
  });

  it("blocks voice cloning without consent and marks unconfigured TTS as blocked (E01)", () => {
    const blockedClone = generatePodcastDraft(
      {
        title: "Test",
        sourceId: "doc-1",
        sourceTitle: "Guide.pdf",
        sourceText: SAMPLE_TEXT,
        speakerCount: 2,
        voiceCloneRequested: true,
        voiceConsentGranted: false,
      },
      true
    );
    expect(blockedClone.synthesisStatus).toBe("blocked");
    expect(blockedClone.dialogue).toHaveLength(0);

    const noTts = generatePodcastDraft(
      {
        title: "Memory Briefing",
        sourceId: "doc-1",
        sourceTitle: "Guide.pdf",
        sourceText: SAMPLE_TEXT,
        speakerCount: 2,
        voiceCloneRequested: false,
        voiceConsentGranted: false,
      },
      false
    );
    expect(noTts.synthesisStatus).toBe("blocked");
    expect(noTts.dialogue.length).toBeGreaterThanOrEqual(3);
    expect(noTts.citations.length).toBeGreaterThanOrEqual(1);
  });

  it("enforces lecture recording consent and orders timestamped segments (E02)", () => {
    expect(canStartLectureRecording(false).allowed).toBe(false);
    expect(canStartLectureRecording(true).allowed).toBe(true);

    const segments = buildLectureSegments([
      { text: "Second part", startSeconds: 20, endSeconds: 30, confidence: 0.6 },
      { text: "First part", startSeconds: 0, endSeconds: 10, confidence: 0.95 },
    ]);
    expect(segments[0].text).toBe("First part");
    expect(segments[1].uncertain).toBe(true);
  });

  it("generates a real PPTX binary buffer and cheat sheet (E03, E04)", async () => {
    const deck = generatePresentationDraft("Memory", "doc-1", "Guide.pdf", SAMPLE_TEXT);
    expect(deck.slides.length).toBeGreaterThanOrEqual(2);
    const buf = await exportPresentationToPptxBuffer(deck);
    expect(buf.subarray(0, 2).toString("utf8")).toBe("PK");

    const sheet = generateCheatSheetDraft("Sheet", "doc-1", "Guide.pdf", SAMPLE_TEXT);
    expect(sheet.definitions.length).toBeGreaterThanOrEqual(1);
  });

  it("supports hint-first Socratic tutoring, homework scan warnings, and formative essay eval (E06-E08)", () => {
    const hintTurn = buildSocraticResponse({
      question: "Why use FSRS?",
      sourceText: SAMPLE_TEXT,
      sourceId: "doc-1",
      sourceTitle: "Guide.pdf",
      difficulty: "standard",
      revealAnswer: false,
      hintStep: 1,
    });
    expect(hintTurn.mode).toBe("hint");
    expect(hintTurn.revealedAnswer).toBeUndefined();

    const scan = processHomeworkScan({
      manualOrExtractedText: "2x + 3 = [illegible]",
      visionConfigured: false,
    });
    expect(scan.illegibleWarnings.length).toBe(1);

    const essay = evaluateEssayWithRubric(SAMPLE_TEXT, [
      { id: "c1", name: "Clarity", maxScore: 10, weight: 1 },
    ]);
    expect(essay.isFormativeEstimate).toBe(true);
    expect(essay.criteriaFeedback[0].citedExcerpt.length).toBeGreaterThan(0);
  });
});

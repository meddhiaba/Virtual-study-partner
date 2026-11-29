import PptxGenJS from "pptxgenjs";
import { z } from "zod";
import {
  extractCitedExcerpts,
  type SourceCitation,
} from "@/services/learning-studio/artifact-pipeline";

/* -------------------------------------------------------------------------- */
/* E01 — AI Podcast Generator                                                 */
/* -------------------------------------------------------------------------- */

export const podcastRequestSchema = z.object({
  title: z.string().min(1).max(160),
  sourceId: z.string().min(1),
  sourceTitle: z.string().min(1),
  sourceText: z.string().min(30).max(50000),
  speakerCount: z.union([z.literal(1), z.literal(2)]).default(2),
  voiceCloneRequested: z.boolean().default(false),
  voiceConsentGranted: z.boolean().default(false),
});

export interface PodcastDialogueLine {
  speaker: string;
  text: string;
  timestampSeconds: number;
  citationIndex?: number;
}

export interface PodcastChapter {
  title: string;
  startSeconds: number;
}

export interface PodcastArtifact {
  title: string;
  speakerCount: 1 | 2;
  dialogue: PodcastDialogueLine[];
  chapters: PodcastChapter[];
  citations: SourceCitation[];
  synthesisStatus: "ready" | "blocked";
  blockedReason?: string;
}

export function generatePodcastDraft(
  input: z.infer<typeof podcastRequestSchema>,
  ttsConfigured: boolean
): PodcastArtifact {
  if (input.voiceCloneRequested && !input.voiceConsentGranted) {
    return {
      title: input.title,
      speakerCount: input.speakerCount,
      dialogue: [],
      chapters: [],
      citations: [],
      synthesisStatus: "blocked",
      blockedReason:
        "Voice cloning requires explicit speaker consent before synthesis.",
    };
  }

  const citations = extractCitedExcerpts(
    input.sourceText,
    input.sourceId,
    input.sourceTitle,
    4
  );

  const speakers =
    input.speakerCount === 2 ? ["Host A (Alex)", "Host B (Sam)"] : ["Narrator"];

  const dialogue: PodcastDialogueLine[] = [
    {
      speaker: speakers[0],
      text: `Welcome to this study briefing on ${input.title}, grounded in ${input.sourceTitle}.`,
      timestampSeconds: 0,
    },
    ...citations.map((c, idx) => ({
      speaker: speakers[(idx + 1) % speakers.length],
      text: `Key point ${idx + 1}: ${c.excerpt}`,
      timestampSeconds: (idx + 1) * 18,
      citationIndex: idx,
    })),
    {
      speaker: speakers[0],
      text: "Review these cited sections and test yourself with a quick quiz.",
      timestampSeconds: (citations.length + 1) * 18,
    },
  ];

  const chapters: PodcastChapter[] = [
    { title: "Introduction", startSeconds: 0 },
    { title: "Core Concepts & Evidence", startSeconds: 18 },
    {
      title: "Wrap-up & Next Steps",
      startSeconds: (citations.length + 1) * 18,
    },
  ];

  return {
    title: input.title,
    speakerCount: input.speakerCount,
    dialogue,
    chapters,
    citations,
    synthesisStatus: ttsConfigured ? "ready" : "blocked",
    blockedReason: ttsConfigured
      ? undefined
      : "Licensed TTS provider credentials are not configured. Script & citations are ready for editing; audio synthesis is blocked.",
  };
}

/* -------------------------------------------------------------------------- */
/* E02 — Live Lecture Transcription                                           */
/* -------------------------------------------------------------------------- */

export interface LectureSegment {
  id: string;
  startSeconds: number;
  endSeconds: number;
  text: string;
  confidence: number;
  uncertain: boolean;
}

export function canStartLectureRecording(consentGranted: boolean): {
  allowed: boolean;
  reason?: string;
} {
  if (!consentGranted) {
    return {
      allowed: false,
      reason: "Explicit microphone and recording consent is required before starting.",
    };
  }
  return { allowed: true };
}

export function buildLectureSegments(
  rawChunks: Array<{ text: string; startSeconds: number; endSeconds: number; confidence?: number }>
): LectureSegment[] {
  return rawChunks
    .slice()
    .sort((a, b) => a.startSeconds - b.startSeconds)
    .map((chunk, idx) => {
      const confidence = chunk.confidence ?? 0.88;
      return {
        id: `seg-${idx + 1}`,
        startSeconds: chunk.startSeconds,
        endSeconds: Math.max(chunk.endSeconds, chunk.startSeconds),
        text: chunk.text.trim(),
        confidence,
        uncertain: confidence < 0.75,
      };
    });
}

/* -------------------------------------------------------------------------- */
/* E03 — AI Presentation Generator + Real PPTX Export                         */
/* -------------------------------------------------------------------------- */

export interface PresentationSlide {
  title: string;
  bullets: string[];
  speakerNotes: string;
  citation?: SourceCitation;
}

export interface PresentationArtifact {
  title: string;
  slides: PresentationSlide[];
  citations: SourceCitation[];
}

export function generatePresentationDraft(
  title: string,
  sourceId: string,
  sourceTitle: string,
  sourceText: string
): PresentationArtifact {
  const citations = extractCitedExcerpts(sourceText, sourceId, sourceTitle, 4);
  const slides: PresentationSlide[] = [
    {
      title,
      bullets: [
        `Source: ${sourceTitle}`,
        "Structured study presentation with verified citations",
      ],
      speakerNotes: `Introduce ${title} based on ${sourceTitle}.`,
    },
    ...citations.map((c, idx) => ({
      title: `Concept ${idx + 1}`,
      bullets: [c.excerpt],
      speakerNotes: `Elaborate on source page ${c.pageNumber ?? 1}: ${c.excerpt}`,
      citation: c,
    })),
  ];
  return { title, slides, citations };
}

export async function exportPresentationToPptxBuffer(
  deck: PresentationArtifact
): Promise<Buffer> {
  const pptx = new PptxGenJS();
  pptx.title = deck.title;
  pptx.author = "VSP 4.0 Learning Studio";

  for (const slideData of deck.slides) {
    const slide = pptx.addSlide();
    slide.addText(slideData.title, {
      x: 0.6,
      y: 0.5,
      w: 8.8,
      h: 0.8,
      fontSize: 24,
      bold: true,
      color: "1E293B",
    });

    const bodyText = slideData.bullets.map((b) => `• ${b}`).join("\n");
    slide.addText(bodyText, {
      x: 0.6,
      y: 1.5,
      w: 8.8,
      h: 3.6,
      fontSize: 15,
      color: "334155",
      valign: "top",
    });

    if (slideData.citation) {
      slide.addText(
        `Source: ${slideData.citation.sourceTitle} (p.${slideData.citation.pageNumber ?? 1})`,
        {
          x: 0.6,
          y: 5.1,
          w: 8.8,
          h: 0.4,
          fontSize: 10,
          color: "64748B",
        }
      );
    }

    if (slideData.speakerNotes) {
      slide.addNotes(slideData.speakerNotes);
    }
  }

  const out = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(out) ? out : Buffer.from(out as ArrayBuffer);
}

/* -------------------------------------------------------------------------- */
/* E04 — AI Cheat Sheet Generator                                             */
/* -------------------------------------------------------------------------- */

export interface CheatSheetArtifact {
  title: string;
  definitions: Array<{ term: string; definition: string }>;
  formulas: string[];
  keyDistinctions: string[];
  citations: SourceCitation[];
  disclaimer: string;
}

export function generateCheatSheetDraft(
  title: string,
  sourceId: string,
  sourceTitle: string,
  sourceText: string
): CheatSheetArtifact {
  const citations = extractCitedExcerpts(sourceText, sourceId, sourceTitle, 3);
  const formulaMatches =
    sourceText.match(/[A-Za-z0-9_]+\s*=\s*[^.;\n]{2,40}/g)?.slice(0, 4) ?? [];

  return {
    title,
    definitions: citations.map((c, idx) => ({
      term: `Key Concept ${idx + 1}`,
      definition: c.excerpt,
    })),
    formulas: formulaMatches,
    keyDistinctions: citations.map(
      (c) => `From ${c.sourceTitle}: ${c.excerpt.slice(0, 120)}`
    ),
    citations,
    disclaimer: "Designed for legitimate study and revision.",
  };
}

/* -------------------------------------------------------------------------- */
/* E06 — Socratic Tutoring Mode                                               */
/* -------------------------------------------------------------------------- */

export type TutorDifficulty = "foundational" | "standard" | "advanced";

export interface SocraticTurnResponse {
  mode: "hint" | "reveal";
  difficulty: TutorDifficulty;
  guidingQuestion: string;
  hint: string;
  revealedAnswer?: string;
  citations: SourceCitation[];
}

export function buildSocraticResponse(params: {
  question: string;
  sourceText: string;
  sourceId: string;
  sourceTitle: string;
  difficulty: TutorDifficulty;
  revealAnswer: boolean;
  hintStep: number;
}): SocraticTurnResponse {
  const citations = extractCitedExcerpts(
    params.sourceText,
    params.sourceId,
    params.sourceTitle,
    2
  );
  const leadExcerpt =
    citations[0]?.excerpt ?? "Review the core definition in your uploaded source.";

  const guidingQuestion =
    params.difficulty === "foundational"
      ? `Before jumping to the answer, what key term in "${params.question}" connects to: "${leadExcerpt.slice(0, 80)}..."?`
      : params.difficulty === "advanced"
        ? `How would you derive the relationship behind "${params.question}" using the principle in your source?`
        : `Which step should come first when solving "${params.question}"?`;

  const hint = `Hint ${params.hintStep}: Look at ${params.sourceTitle} — "${leadExcerpt}"`;

  return {
    mode: params.revealAnswer ? "reveal" : "hint",
    difficulty: params.difficulty,
    guidingQuestion,
    hint,
    revealedAnswer: params.revealAnswer
      ? `Grounded answer from ${params.sourceTitle}: ${leadExcerpt}`
      : undefined,
    citations,
  };
}

/* -------------------------------------------------------------------------- */
/* E07 — Homework Scanning                                                    */
/* -------------------------------------------------------------------------- */

export interface HomeworkScanResult {
  extractedText: string;
  ocrStatus: "ready" | "blocked";
  blockedReason?: string;
  illegibleWarnings: string[];
  cropApplied: boolean;
  rotationDegrees: number;
}

export function processHomeworkScan(params: {
  manualOrExtractedText: string;
  visionConfigured: boolean;
  rotationDegrees?: number;
  cropped?: boolean;
}): HomeworkScanResult {
  const text = params.manualOrExtractedText.trim();
  const illegibleWarnings: string[] = [];
  if (text.includes("[illegible]") || text.includes("???")) {
    illegibleWarnings.push(
      "Some regions were marked uncertain/illegible; please verify before starting tutoring."
    );
  }

  return {
    extractedText: text,
    ocrStatus: params.visionConfigured || text.length > 0 ? "ready" : "blocked",
    blockedReason:
      !params.visionConfigured && text.length === 0
        ? "OCR/Vision provider is not configured. Paste or edit the problem text manually."
        : undefined,
    illegibleWarnings,
    cropApplied: Boolean(params.cropped),
    rotationDegrees: params.rotationDegrees ?? 0,
  };
}

/* -------------------------------------------------------------------------- */
/* E08 — AI Essay Evaluation                                                  */
/* -------------------------------------------------------------------------- */

export const rubricCriterionSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  maxScore: z.number().min(1).max(100),
  weight: z.number().min(0).max(10).default(1),
});

export type RubricCriterion = z.infer<typeof rubricCriterionSchema>;

export interface EssayEvaluationResult {
  isFormativeEstimate: true;
  label: "Formative AI Estimate — Not an Official Grade";
  totalScore: number;
  maxTotalScore: number;
  criteriaFeedback: Array<{
    criterionId: string;
    name: string;
    score: number;
    maxScore: number;
    citedExcerpt: string;
    suggestion: string;
  }>;
  challengeable: true;
}

export function evaluateEssayWithRubric(
  essayText: string,
  rubric: RubricCriterion[]
): EssayEvaluationResult {
  const sentences = essayText
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wordCount = essayText.trim().split(/\s+/).filter(Boolean).length;
  const completenessRatio = Math.min(1, Math.max(0.4, wordCount / 180));

  const criteriaFeedback = rubric.map((criterion, idx) => {
    const score = Math.round(criterion.maxScore * completenessRatio * 10) / 10;
    const citedExcerpt =
      sentences[idx % Math.max(1, sentences.length)] ??
      essayText.slice(0, 120);

    return {
      criterionId: criterion.id,
      name: criterion.name,
      score,
      maxScore: criterion.maxScore,
      citedExcerpt,
      suggestion:
        wordCount < 120
          ? `Expand "${criterion.name}" with concrete supporting evidence.`
          : `Strengthen transitions and verify claims in "${criterion.name}".`,
    };
  });

  const totalScore =
    Math.round(
      criteriaFeedback.reduce((acc, item) => acc + item.score, 0) * 10
    ) / 10;
  const maxTotalScore = rubric.reduce((acc, item) => acc + item.maxScore, 0);

  return {
    isFormativeEstimate: true,
    label: "Formative AI Estimate — Not an Official Grade",
    totalScore,
    maxTotalScore,
    criteriaFeedback,
    challengeable: true,
  };
}

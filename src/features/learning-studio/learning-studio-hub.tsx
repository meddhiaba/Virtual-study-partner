"use client";

import { useState } from "react";
import {
  Headphones,
  Mic,
  Presentation,
  FileSpreadsheet,
  Highlighter,
  HelpCircle,
  ScanLine,
  FileCheck2,
  Download,
  AlertTriangle,
  Play,
  Pause,
  Square,
  CheckCircle2,
  Printer,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  generatePodcastDraft,
  canStartLectureRecording,
  buildLectureSegments,
  generatePresentationDraft,
  generateCheatSheetDraft,
  buildSocraticResponse,
  processHomeworkScan,
  evaluateEssayWithRubric,
  type PodcastArtifact,
  type PresentationArtifact,
  type CheatSheetArtifact,
  type TutorDifficulty,
  type SocraticTurnResponse,
  type EssayEvaluationResult,
} from "@/services/learning-studio/studio-engines";

type StudioTab =
  | "podcast"
  | "lecture"
  | "slides"
  | "cheatsheet"
  | "annotations"
  | "socratic"
  | "homework"
  | "essay";

interface PdfAnnotationItem {
  id: string;
  pageNumber: number;
  type: "highlight" | "comment" | "bookmark";
  anchorText: string;
  noteText: string;
  createdAt: string;
}

const DEFAULT_SOURCE_TEXT =
  "Spaced repetition schedules reviews at increasing intervals to strengthen long-term memory recall. Active recall forces retrieval from memory rather than passive re-reading. FSRS models memory stability and difficulty after each review rating. Combining retrieval practice with interleaving improves transfer across problem types.";

const ANNOTATIONS_STORAGE_KEY = "vsp_v4_pdf_annotations_v1";

export function LearningStudioHub() {
  const [activeTab, setActiveTab] = useState<StudioTab>("podcast");
  const [sourceTitle, setSourceTitle] = useState("Cognitive Science Study Guide.pdf");
  const [sourceText, setSourceText] = useState(DEFAULT_SOURCE_TEXT);

  // E01 Podcast
  const [speakerCount, setSpeakerCount] = useState<1 | 2>(2);
  const [podcast, setPodcast] = useState<PodcastArtifact | null>(null);

  // E02 Live Lecture
  const [lectureConsent, setLectureConsent] = useState(false);
  const [lectureState, setLectureState] = useState<"idle" | "recording" | "paused" | "stopped">("idle");
  const [lectureInput, setLectureInput] = useState(
    "Today we cover FSRS memory stability. Notice how active recall outperforms passive review."
  );

  // E03 Presentation
  const [deck, setDeck] = useState<PresentationArtifact | null>(null);
  const [exportingPptx, setExportingPptx] = useState(false);

  // E04 Cheat Sheet
  const [cheatSheet, setCheatSheet] = useState<CheatSheetArtifact | null>(null);

  // E05 PDF Annotations
  const [annotations, setAnnotations] = useState<PdfAnnotationItem[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = localStorage.getItem(ANNOTATIONS_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as PdfAnnotationItem[]) : [];
    } catch {
      return [];
    }
  });
  const [annPage, setAnnPage] = useState(1);
  const [annType, setAnnType] = useState<"highlight" | "comment" | "bookmark">("highlight");
  const [annAnchor, setAnnAnchor] = useState("FSRS models memory stability");
  const [annNote, setAnnNote] = useState("Link to flashcard deck");

  // E06 Socratic Tutor
  const [difficulty, setDifficulty] = useState<TutorDifficulty>("standard");
  const [tutorQuestion, setTutorQuestion] = useState("Why does spaced repetition beat cramming?");
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [socraticTurn, setSocraticTurn] = useState<SocraticTurnResponse | null>(null);

  // E07 Homework Scan
  const [hwText, setHwText] = useState("Solve for x: 2x + 6 = 14 [illegible]");
  const [hwRotation, setHwRotation] = useState(0);
  const [hwCropped, setHwCropped] = useState(false);

  // E08 Essay Evaluator
  const [essayText, setEssayText] = useState(
    "Active recall and spaced repetition form the backbone of evidence-based study. By testing retrieval before forgetting occurs, learners build durable schemas."
  );
  const [essayEval, setEssayEval] = useState<EssayEvaluationResult | null>(null);

  function saveAnnotations(next: PdfAnnotationItem[]) {
    setAnnotations(next);
    try {
      localStorage.setItem(ANNOTATIONS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }

  function handleGeneratePodcast() {
    const result = generatePodcastDraft(
      {
        title: `${sourceTitle} Briefing`,
        sourceId: "doc-active",
        sourceTitle,
        sourceText,
        speakerCount,
        voiceCloneRequested: false,
        voiceConsentGranted: false,
      },
      false
    );
    setPodcast(result);
    toast.success("Podcast script & citations generated");
  }

  function handleStartLecture() {
    const check = canStartLectureRecording(lectureConsent);
    if (!check.allowed) {
      toast.error(check.reason ?? "Consent required");
      return;
    }
    setLectureState("recording");
    toast.success("Lecture recording started with consent");
  }

  function handleGenerateSlides() {
    const generated = generatePresentationDraft(
      sourceTitle.replace(/\.pdf$/i, ""),
      "doc-active",
      sourceTitle,
      sourceText
    );
    setDeck(generated);
    toast.success("Source-grounded slide deck generated");
  }

  async function handleExportPptx() {
    if (!deck) return;
    setExportingPptx(true);
    try {
      const res = await fetch("/api/studio/pptx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(deck),
      });
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${deck.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pptx`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Exported editable .pptx file");
    } catch {
      toast.error("Failed to export PPTX");
    } finally {
      setExportingPptx(false);
    }
  }

  function handleGenerateCheatSheet() {
    setCheatSheet(
      generateCheatSheetDraft(
        `${sourceTitle} — Cheat Sheet`,
        "doc-active",
        sourceTitle,
        sourceText
      )
    );
    toast.success("Cheat sheet generated");
  }

  function handleAddAnnotation() {
    const item: PdfAnnotationItem = {
      id: `ann-${Date.now()}`,
      pageNumber: annPage,
      type: annType,
      anchorText: annAnchor,
      noteText: annNote,
      createdAt: new Date().toISOString(),
    };
    saveAnnotations([item, ...annotations]);
    toast.success(`Saved ${annType} on page ${annPage}`);
  }

  function handleRunSocratic(reveal: boolean) {
    setRevealAnswer(reveal);
    setSocraticTurn(
      buildSocraticResponse({
        question: tutorQuestion,
        sourceText,
        sourceId: "doc-active",
        sourceTitle,
        difficulty,
        revealAnswer: reveal,
        hintStep: 1,
      })
    );
  }

  function handleEvaluateEssay() {
    setEssayEval(
      evaluateEssayWithRubric(essayText, [
        { id: "thesis", name: "Thesis & Clarity", maxScore: 10, weight: 1 },
        { id: "evidence", name: "Evidence & Citations", maxScore: 10, weight: 1 },
        { id: "structure", name: "Structure & Flow", maxScore: 10, weight: 1 },
      ])
    );
    toast.success("Formative rubric evaluation complete");
  }

  const tabs: Array<{ id: StudioTab; label: string; icon: typeof Headphones }> = [
    { id: "podcast", label: "AI Podcast (E01)", icon: Headphones },
    { id: "lecture", label: "Live Lecture (E02)", icon: Mic },
    { id: "slides", label: "Presentations (E03)", icon: Presentation },
    { id: "cheatsheet", label: "Cheat Sheet (E04)", icon: FileSpreadsheet },
    { id: "annotations", label: "PDF Annotate (E05)", icon: Highlighter },
    { id: "socratic", label: "Socratic Tutor (E06)", icon: HelpCircle },
    { id: "homework", label: "Homework Scan (E07)", icon: ScanLine },
    { id: "essay", label: "Essay Eval (E08)", icon: FileCheck2 },
  ];

  const lectureSegments = buildLectureSegments(
    lectureInput
      .split(/(?<=[.!?])\s+/)
      .filter(Boolean)
      .map((text, idx) => ({
        text,
        startSeconds: idx * 12,
        endSeconds: (idx + 1) * 12,
        confidence: idx === 1 ? 0.68 : 0.92,
      }))
  );

  const hwResult = processHomeworkScan({
    manualOrExtractedText: hwText,
    visionConfigured: false,
    rotationDegrees: hwRotation,
    cropped: hwCropped,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Learning Studio</h1>
          <p className="text-sm text-muted-foreground">
            One authorized source powers podcasts, lecture transcripts, PPTX slides, cheat sheets, PDF annotations, Socratic tutoring, homework scans, and rubric feedback.
          </p>
        </div>
      </div>

      {/* Shared Source Material */}
      <section className="rounded-xl border bg-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-medium" htmlFor="studio-source-title">
            Active Source Document
          </label>
          <span className="text-xs text-muted-foreground">
            Single ingestion • Workspace-scoped cache
          </span>
        </div>
        <input
          id="studio-source-title"
          value={sourceTitle}
          onChange={(e) => setSourceTitle(e.target.value)}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Document title..."
        />
        <textarea
          value={sourceText}
          onChange={(e) => setSourceText(e.target.value)}
          rows={3}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          placeholder="Paste or load source text..."
        />
      </section>

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Learning Studio tools">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "border-primary bg-primary/10 text-primary"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        {activeTab === "podcast" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">Speakers:</span>
                <Button
                  variant={speakerCount === 1 ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSpeakerCount(1)}
                >
                  1 Speaker
                </Button>
                <Button
                  variant={speakerCount === 2 ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSpeakerCount(2)}
                >
                  2 Speakers
                </Button>
              </div>
              <Button onClick={handleGeneratePodcast}>Generate Cited Podcast</Button>
            </div>

            {podcast && (
              <div className="space-y-3">
                {podcast.synthesisStatus === "blocked" && (
                  <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-sm">
                    <AlertTriangle className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                    <span>{podcast.blockedReason}</span>
                  </div>
                )}
                <div className="space-y-2">
                  {podcast.dialogue.map((line, i) => (
                    <div key={i} className="rounded-lg border p-3 text-sm">
                      <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                        <span className="font-semibold text-foreground">{line.speaker}</span>
                        <span>{line.timestampSeconds}s</span>
                      </div>
                      <p>{line.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "lecture" && (
          <div className="space-y-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={lectureConsent}
                onChange={(e) => setLectureConsent(e.target.checked)}
              />
              I confirm all participants granted explicit recording & transcription consent.
            </label>
            <div className="flex flex-wrap items-center gap-2">
              <Button onClick={handleStartLecture} size="sm">
                <Play className="h-4 w-4 mr-1" /> Start Recording
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLectureState("paused")}
                disabled={lectureState !== "recording"}
              >
                <Pause className="h-4 w-4 mr-1" /> Pause
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setLectureState("stopped")}
                disabled={lectureState === "idle"}
              >
                <Square className="h-4 w-4 mr-1" /> Stop
              </Button>
              <span className="text-xs font-medium px-2 py-1 rounded bg-muted">
                Status: {lectureState}
              </span>
            </div>
            <textarea
              value={lectureInput}
              onChange={(e) => setLectureInput(e.target.value)}
              rows={2}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              aria-label="Imported or live transcript text"
            />
            <div className="space-y-2">
              {lectureSegments.map((seg) => (
                <div key={seg.id} className="flex items-start justify-between gap-3 rounded-lg border p-3 text-sm">
                  <div>
                    <span className="text-xs font-mono text-muted-foreground mr-2">
                      [{seg.startSeconds}s–{seg.endSeconds}s]
                    </span>
                    {seg.text}
                  </div>
                  {seg.uncertain && (
                    <span className="shrink-0 rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
                      Uncertain
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "slides" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleGenerateSlides}>Generate Slide Outline</Button>
              {deck && (
                <Button variant="outline" onClick={handleExportPptx} disabled={exportingPptx}>
                  <Download className="h-4 w-4 mr-1" />
                  {exportingPptx ? "Exporting..." : "Export PPTX"}
                </Button>
              )}
            </div>
            {deck && (
              <div className="grid gap-3 md:grid-cols-2">
                {deck.slides.map((slide, idx) => (
                  <div key={idx} className="rounded-lg border p-4 space-y-2">
                    <div className="text-xs text-muted-foreground">Slide {idx + 1}</div>
                    <h3 className="font-semibold">{slide.title}</h3>
                    <ul className="list-disc pl-5 text-sm space-y-1">
                      {slide.bullets.map((b, bi) => (
                        <li key={bi}>{b}</li>
                      ))}
                    </ul>
                    <p className="text-xs text-muted-foreground border-t pt-2">
                      Notes: {slide.speakerNotes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "cheatsheet" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleGenerateCheatSheet}>Generate Cheat Sheet</Button>
              {cheatSheet && (
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="h-4 w-4 mr-1" /> Print / Save PDF
                </Button>
              )}
            </div>
            {cheatSheet && (
              <div className="space-y-3 rounded-lg border p-4">
                <h3 className="font-semibold text-lg">{cheatSheet.title}</h3>
                <p className="text-xs text-muted-foreground">{cheatSheet.disclaimer}</p>
                <div className="grid gap-2 md:grid-cols-2">
                  {cheatSheet.definitions.map((d, i) => (
                    <div key={i} className="rounded border p-3 text-sm">
                      <div className="font-medium">{d.term}</div>
                      <p className="text-muted-foreground">{d.definition}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "annotations" && (
          <div className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-4">
              <input
                type="number"
                min={1}
                value={annPage}
                onChange={(e) => setAnnPage(Math.max(1, Number(e.target.value)))}
                className="rounded-md border bg-background px-3 py-2 text-sm"
                aria-label="Page number"
              />
              <select
                value={annType}
                onChange={(e) =>
                  setAnnType(e.target.value as "highlight" | "comment" | "bookmark")
                }
                className="rounded-md border bg-background px-3 py-2 text-sm"
                aria-label="Annotation type"
              >
                <option value="highlight">Highlight</option>
                <option value="comment">Comment</option>
                <option value="bookmark">Bookmark</option>
              </select>
              <input
                value={annAnchor}
                onChange={(e) => setAnnAnchor(e.target.value)}
                className="rounded-md border bg-background px-3 py-2 text-sm sm:col-span-2"
                placeholder="Selected text anchor..."
              />
            </div>
            <div className="flex gap-2">
              <input
                value={annNote}
                onChange={(e) => setAnnNote(e.target.value)}
                className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
                placeholder="Annotation comment or flashcard link note..."
              />
              <Button onClick={handleAddAnnotation}>Save Annotation</Button>
            </div>
            <div className="space-y-2">
              {annotations.map((ann) => (
                <div key={ann.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
                  <div>
                    <span className="font-medium capitalize">{ann.type}</span> · Page {ann.pageNumber}:{" "}
                    <span className="italic">&ldquo;{ann.anchorText}&rdquo;</span>
                    {ann.noteText && (
                      <div className="text-xs text-muted-foreground mt-1">{ann.noteText}</div>
                    )}
                  </div>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "socratic" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as TutorDifficulty)}
                className="rounded-md border bg-background px-3 py-2 text-sm"
                aria-label="Tutor difficulty"
              >
                <option value="foundational">Foundational</option>
                <option value="standard">Standard</option>
                <option value="advanced">Advanced</option>
              </select>
              <input
                value={tutorQuestion}
                onChange={(e) => setTutorQuestion(e.target.value)}
                className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
              />
              <Button onClick={() => handleRunSocratic(false)}>Get Hint First</Button>
              <Button variant="outline" onClick={() => handleRunSocratic(true)}>
                Reveal Answer
              </Button>
            </div>
            {socraticTurn && (
              <div className="rounded-lg border p-4 space-y-2 text-sm">
                <div className="font-medium">Guiding Question: {socraticTurn.guidingQuestion}</div>
                <div className="text-muted-foreground">{socraticTurn.hint}</div>
                {revealAnswer && socraticTurn.revealedAnswer && (
                  <div className="rounded bg-primary/10 p-3 text-foreground">
                    {socraticTurn.revealedAnswer}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {activeTab === "homework" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setHwRotation((r) => (r + 90) % 360)}
              >
                Rotate ({hwRotation}°)
              </Button>
              <Button
                variant={hwCropped ? "default" : "outline"}
                size="sm"
                onClick={() => setHwCropped((c) => !c)}
              >
                {hwCropped ? "Cropped" : "Crop Region"}
              </Button>
            </div>
            <textarea
              value={hwText}
              onChange={(e) => setHwText(e.target.value)}
              rows={3}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              aria-label="Extracted homework text"
            />
            {hwResult.illegibleWarnings.map((w, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-amber-600 dark:text-amber-400">
                <AlertTriangle className="h-4 w-4" />
                <span>{w}</span>
              </div>
            ))}
            <Button
              onClick={() => {
                setTutorQuestion(hwResult.extractedText);
                setActiveTab("socratic");
                handleRunSocratic(false);
              }}
            >
              Start Guided Socratic Help
            </Button>
          </div>
        )}

        {activeTab === "essay" && (
          <div className="space-y-4">
            <textarea
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              rows={4}
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              aria-label="Essay submission"
            />
            <Button onClick={handleEvaluateEssay}>Evaluate with Rubric</Button>
            {essayEval && (
              <div className="space-y-3 rounded-lg border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold rounded bg-amber-500/15 px-2 py-1 text-amber-600 dark:text-amber-400">
                    {essayEval.label}
                  </span>
                  <span className="font-semibold">
                    {essayEval.totalScore} / {essayEval.maxTotalScore}
                  </span>
                </div>
                <div className="space-y-2">
                  {essayEval.criteriaFeedback.map((c) => (
                    <div key={c.criterionId} className="rounded border p-3 text-sm space-y-1">
                      <div className="flex justify-between font-medium">
                        <span>{c.name}</span>
                        <span>
                          {c.score} / {c.maxScore}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Excerpt: &ldquo;{c.citedExcerpt}&rdquo;
                      </p>
                      <p className="text-xs">{c.suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

"use client";

import { useState } from "react";
import { Timer, Mic, BarChart2, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  submitTimedExam,
  computeTopicMastery,
  type ExamQuestion,
  type ExamSessionState,
} from "@/services/academics/exam-engine";

const SAMPLE_QUESTIONS: ExamQuestion[] = [
  {
    id: "q1",
    prompt: "Which algorithm models memory stability and difficulty for spaced repetition?",
    options: ["FSRS", "Bubble Sort", "Dijkstra"],
    correctIndex: 0,
    topic: "Memory Science",
    mistakeCategory: "conceptual",
  },
  {
    id: "q2",
    prompt: "What must be verified before recording live lecture audio?",
    options: ["Dark mode", "Explicit participant consent", "PPTX export"],
    correctIndex: 1,
    topic: "Privacy & Consent",
    mistakeCategory: "compliance",
  },
];

const EXAM_STORAGE_KEY = "vsp_v4_timed_exam_v1";

function createFreshSession(nowMs = 0): ExamSessionState {
  return {
    sessionId: nowMs > 0 ? `exam-${nowMs}` : "exam-initial",
    title: "VSP Mock Exam — Foundations",
    startedAtMs: nowMs,
    expiresAtMs: nowMs + 15 * 60 * 1000,
    answers: {},
    submitted: false,
    score: null,
    maxScore: SAMPLE_QUESTIONS.length,
    mistakeCategories: {},
  };
}

export function ExamCenterView() {
  const [session, setSession] = useState<ExamSessionState>(() => {
    if (typeof window === "undefined") return createFreshSession();
    try {
      const raw = localStorage.getItem(EXAM_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ExamSessionState) : createFreshSession();
    } catch {
      return createFreshSession();
    }
  });

  // E13 Oral Exam
  const [oralMicConsent, setOralMicConsent] = useState(false);
  const [oralInput, setOralInput] = useState(
    "Active recall strengthens retrieval pathways by requiring effortful memory reconstruction."
  );
  const [oralTranscript, setOralTranscript] = useState<string[]>([]);

  // E14 Topic Mastery with Manual Override
  const [overrideVal, setOverrideVal] = useState<number | undefined>(undefined);

  function persistSession(next: ExamSessionState) {
    setSession(next);
    try {
      localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  function handleSelectAnswer(qId: string, optionIdx: number) {
    if (session.submitted) return;
    persistSession({
      ...session,
      answers: { ...session.answers, [qId]: optionIdx },
    });
  }

  function handleSubmitExam() {
    const { nextSession, alreadySubmitted } = submitTimedExam(session, SAMPLE_QUESTIONS);
    if (alreadySubmitted) {
      toast.info("Exam already submitted — duplicate scoring prevented");
      return;
    }
    persistSession(nextSession);
    toast.success(`Self-practice score: ${nextSession.score} / ${nextSession.maxScore}`);
  }

  function handleResetExam() {
    persistSession(createFreshSession(Date.now()));
    toast.info("Started fresh timed practice session");
  }

  function handleOralSubmit() {
    if (!oralInput.trim()) return;
    setOralTranscript([
      ...oralTranscript,
      `Candidate (${oralMicConsent ? "Voice/Text" : "Typed"}): ${oralInput.trim()}`,
      "Examiner Follow-up: Give one concrete example of how you would apply this in a 30-minute study block.",
    ]);
    setOralInput("");
    toast.success("Oral response recorded with follow-up");
  }

  const masteryList = computeTopicMastery([
    {
      topicName: "Memory Science",
      correctCount: session.submitted && session.answers.q1 === 0 ? 3 : 1,
      totalCount: 4,
      manualOverride: overrideVal,
    },
    {
      topicName: "New Topic (Insufficient Evidence)",
      correctCount: 1,
      totalCount: 1,
    },
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Examination Center</h1>
        <p className="text-sm text-muted-foreground">
          Timed mock exams with reload persistence, AI oral practice, and evidence-driven topic mastery.
        </p>
      </div>

      {/* E12 Timed Exam Simulator */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">{session.title} (E12)</h2>
          </div>
          <span className="rounded bg-amber-500/15 px-2 py-1 text-xs font-medium text-amber-600 dark:text-amber-400">
            Self-Practice — Not an Official Assessment
          </span>
        </div>

        <div className="space-y-3">
          {SAMPLE_QUESTIONS.map((q, idx) => (
            <div key={q.id} className="rounded-lg border p-4 space-y-2">
              <div className="font-medium text-sm">
                {idx + 1}. {q.prompt}
              </div>
              <div className="flex flex-wrap gap-2">
                {q.options.map((opt, oi) => {
                  const selected = session.answers[q.id] === oi;
                  return (
                    <Button
                      key={oi}
                      size="sm"
                      variant={selected ? "default" : "outline"}
                      disabled={session.submitted}
                      onClick={() => handleSelectAnswer(q.id, oi)}
                    >
                      {opt}
                    </Button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleSubmitExam} disabled={session.submitted}>
            {session.submitted ? `Submitted (${session.score}/${session.maxScore})` : "Submit Exam"}
          </Button>
          <Button variant="outline" onClick={handleResetExam}>
            <RotateCcw className="h-4 w-4 mr-1" /> New Practice Attempt
          </Button>
        </div>
      </section>

      {/* E13 AI Oral Examination */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Mic className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">AI Oral Examination (E13)</h2>
        </div>
        <label className="flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={oralMicConsent}
            onChange={(e) => setOralMicConsent(e.target.checked)}
          />
          Enable microphone permission (optional — equivalent typed mode always available)
        </label>
        <div className="flex gap-2">
          <input
            value={oralInput}
            onChange={(e) => setOralInput(e.target.value)}
            className="flex-1 rounded-md border bg-background px-3 py-2 text-sm"
            placeholder="Type or dictate your oral exam response..."
          />
          <Button onClick={handleOralSubmit}>Submit Turn</Button>
        </div>
        {oralTranscript.length > 0 && (
          <div className="space-y-2 rounded-lg border p-3 text-sm">
            {oralTranscript.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </div>
        )}
      </section>

      {/* E14 Topic Mastery Tracking */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Topic Mastery Evidence (E14)</h2>
          </div>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setOverrideVal(0.9)}>
              Override Mastery (90%)
            </Button>
            {overrideVal !== undefined && (
              <Button size="sm" variant="ghost" onClick={() => setOverrideVal(undefined)}>
                Clear Override
              </Button>
            )}
          </div>
        </div>
        <div className="space-y-2">
          {masteryList.map((m) => (
            <div key={m.topicName} className="flex items-center justify-between rounded-lg border p-3 text-sm">
              <div>
                <div className="font-medium">{m.topicName}</div>
                <div className="text-xs text-muted-foreground">
                  Evidence: {m.correctCount}/{m.totalCount}
                  {m.manualOverride !== undefined && " • Human override active"}
                </div>
              </div>
              <span className="rounded bg-muted px-2 py-1 text-xs font-medium capitalize">
                {m.status.replace("_", " ")}
                {m.estimatedMastery !== null ? ` (${Math.round(m.estimatedMastery * 100)}%)` : ""}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

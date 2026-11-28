"use client";

import { useState } from "react";
import { HelpCircle, Plus, CheckCircle2, XCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { gradeQuizAttempt, type QuizGradeResult } from "@/lib/learning/quiz-scoring";
import { usePersistentState } from "@/hooks/use-local-crud";

interface LocalQuestion {
  id: string;
  question_type: "mcq" | "true_false" | "short_answer";
  prompt: string;
  correct_answer: string;
}

export default function QuizzesPage() {
  const [questions, setQuestions] = usePersistentState<LocalQuestion[]>("vsp2:quizzes", []);
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  const [qType, setQType] = useState<LocalQuestion["question_type"]>("short_answer");
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<QuizGradeResult | null>(null);

  const addQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !answer.trim()) return;
    setQuestions((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        question_type: qType,
        prompt: prompt.trim(),
        correct_answer: answer.trim(),
      },
    ]);
    setPrompt("");
    setAnswer("");
    setResult(null);
    toast.success("Question added");
  };

  const deleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setResult(null);
  };

  const submitQuiz = () => {
    setResult(gradeQuizAttempt(questions, userAnswers));
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Interactive Quizzes</h1>
        <p className="text-sm text-muted-foreground">
          Build and attempt multiple-choice, true/false, and short-answer quizzes.
        </p>
      </div>

      <form onSubmit={addQuestion} className="grid gap-2 sm:grid-cols-5">
        <select
          aria-label="Question type"
          value={qType}
          onChange={(e) => setQType(e.target.value as LocalQuestion["question_type"])}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm"
        >
          <option value="short_answer">Short Answer</option>
          <option value="true_false">True / False</option>
          <option value="mcq">Multiple Choice</option>
        </select>
        <Input
          className="sm:col-span-2"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Question prompt..."
          aria-label="Question prompt"
        />
        <Input
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Expected answer..."
          aria-label="Expected answer"
        />
        <Button type="submit" className="gap-1.5">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>

      {questions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
            <HelpCircle className="h-8 w-8 mb-2 opacity-50" />
            Add questions above to test your knowledge.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Quiz ({questions.length} questions)</CardTitle>
            {result && <Badge variant="success">Score: {result.score}%</Badge>}
          </CardHeader>
          <CardContent className="space-y-4">
            {questions.map((q, idx) => {
              const graded = result?.perQuestion[q.id];
              return (
                <div key={q.id} className="space-y-1.5 border-b border-border pb-3 last:border-0">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>
                      {idx + 1}. {q.prompt}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {result &&
                        (graded ? (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        ) : (
                          <XCircle className="h-4 w-4 text-error" />
                        ))}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteQuestion(q.id)}
                        aria-label="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-error" />
                      </Button>
                    </div>
                  </div>
                  <Input
                    value={userAnswers[q.id] ?? ""}
                    onChange={(e) =>
                      setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                    }
                    placeholder="Your answer..."
                  />
                </div>
              );
            })}
            <Button onClick={submitQuiz}>Submit Quiz</Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

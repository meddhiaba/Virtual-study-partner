"use client";

import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDurationSeconds } from "@/lib/productivity/calculations";

const MODES = {
  focus: { label: "Focus", minutes: 25 },
  short_break: { label: "Short Break", minutes: 5 },
  long_break: { label: "Long Break", minutes: 15 },
} as const;

type FocusModeKey = keyof typeof MODES;

export default function FocusPage() {
  const [mode, setMode] = useState<FocusModeKey>("focus");
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60);
  const [running, setRunning] = useState(false);
  const [distractionFree, setDistractionFree] = useState(false);
  const [completedCount, setCompletedCount] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          setCompletedCount((c) => c + 1);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const selectMode = (next: FocusModeKey) => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(MODES[next].minutes * 60);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Pomodoro &amp; Focus Mode</h1>
          <p className="text-sm text-muted-foreground">
            Deep work timer with configurable intervals and session tracking.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setDistractionFree(!distractionFree)}
        >
          {distractionFree ? (
            <>
              <Minimize2 className="h-4 w-4" />
              Exit Zen
            </>
          ) : (
            <>
              <Maximize2 className="h-4 w-4" />
              Zen Mode
            </>
          )}
        </Button>
      </div>

      <Card className="text-center">
        <CardHeader>
          <div className="flex justify-center gap-2">
            {(Object.keys(MODES) as FocusModeKey[]).map((key) => (
              <Button
                key={key}
                size="sm"
                variant={mode === key ? "default" : "outline"}
                onClick={() => selectMode(key)}
              >
                {MODES[key].label}
              </Button>
            ))}
          </div>
        </CardHeader>
        <CardContent className="space-y-6 py-6">
          <div className="font-mono text-6xl font-bold tracking-tight">
            {formatDurationSeconds(secondsLeft)}
          </div>

          <div className="flex justify-center gap-3">
            <Button size="lg" onClick={() => setRunning(!running)} className="gap-2">
              {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {running ? "Pause" : "Start"}
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => selectMode(mode)}
              aria-label="Reset timer"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {!distractionFree && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Today&apos;s Focus Summary</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">
            Completed sessions today: <strong className="text-foreground">{completedCount}</strong>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

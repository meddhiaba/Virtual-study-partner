"use client";

import { useEffect, useState } from "react";
import { Play, Pause, RotateCcw, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  const totalSeconds = MODES[mode].minutes * 60;
  const progress = (totalSeconds - secondsLeft) / totalSeconds;
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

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

      <div className="elevated-card rounded-2xl border border-border bg-surface p-8 text-center space-y-8">
        <div className="inline-flex rounded-xl border border-border bg-surface-muted/60 p-1">
          {(Object.keys(MODES) as FocusModeKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => selectMode(key)}
              className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                mode === key
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {MODES[key].label}
            </button>
          ))}
        </div>

        {/* SVG Progress Ring */}
        <div className="relative mx-auto flex h-60 w-60 items-center justify-center">
          <svg className="h-60 w-60 -rotate-90" viewBox="0 0 240 240">
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="var(--surface-muted)"
              strokeWidth="10"
            />
            <circle
              cx="120"
              cy="120"
              r={radius}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-500 ease-linear"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-5xl font-bold tracking-tight tabular-nums">
              {formatDurationSeconds(secondsLeft)}
            </span>
            <span className="mt-1 text-xs uppercase tracking-wider text-muted-foreground">
              {MODES[mode].label}
            </span>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button size="lg" onClick={() => setRunning(!running)} className="gap-2 px-8">
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {running ? "Pause" : "Start Focus"}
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
      </div>

      {!distractionFree && (
        <div className="elevated-card flex items-center justify-between rounded-xl border border-border bg-surface px-5 py-4 text-sm">
          <span className="text-muted-foreground">Completed sessions today</span>
          <span className="font-mono font-semibold tabular-nums">{completedCount}</span>
        </div>
      )}
    </div>
  );
}

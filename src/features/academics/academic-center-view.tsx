"use client";

import { useState } from "react";
import { Calculator, CalendarClock, EyeOff, Undo2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  calculateWeightedGrades,
  previewTimetableImport,
  type GradeItemInput,
  type TimetablePreviewEntry,
} from "@/services/academics/grade-calculator";

const INITIAL_GRADES: GradeItemInput[] = [
  {
    id: "g1",
    courseKey: "algo",
    title: "Algorithms Midterm",
    score: 15.5,
    maxScore: 20,
    coefficient: 3,
    isOfficial: true,
  },
  {
    id: "g2",
    courseKey: "db",
    title: "Database Systems Project",
    score: 17,
    maxScore: 20,
    coefficient: 2,
    isOfficial: true,
  },
  {
    id: "g3",
    courseKey: "ai",
    title: "AI Foundations (What-If)",
    score: 14,
    maxScore: 20,
    coefficient: 2,
    isPredicted: true,
  },
];

export function AcademicCenterView() {
  const [hiddenForPro, setHiddenForPro] = useState(false);
  const [scaleMax, setScaleMax] = useState<20 | 4>(20);
  const [grades, setGrades] = useState<GradeItemInput[]>(INITIAL_GRADES);
  const [newTitle, setNewTitle] = useState("");
  const [newScore, setNewScore] = useState("16");
  const [newCoef, setNewCoef] = useState("2");
  const [newPredicted, setNewPredicted] = useState(true);

  const [timetableRaw, setTimetableRaw] = useState(
    "Monday | 09:00-10:30 | Algorithms | B204\nTuesday | 14:00-15:30 | Database Systems | Lab 2\nTBD | 11:00-12:00 | Linear Algebra | Room TBD"
  );
  const [previewEntries, setPreviewEntries] = useState<TimetablePreviewEntry[]>([]);
  const [importedCount, setImportedCount] = useState(0);

  if (hiddenForPro) {
    return (
      <div className="rounded-xl border bg-card p-6 space-y-3">
        <h1 className="text-xl font-semibold">Academic Center Hidden</h1>
        <p className="text-sm text-muted-foreground">
          Academic modules are hidden for professional workspace mode.
        </p>
        <Button variant="outline" onClick={() => setHiddenForPro(false)}>
          Re-enable Academic Center
        </Button>
      </div>
    );
  }

  const calc = calculateWeightedGrades(grades, scaleMax);

  function handleAddGrade() {
    if (!newTitle.trim()) return;
    const item: GradeItemInput = {
      id: `g-${Date.now()}`,
      courseKey: newTitle.toLowerCase().replace(/\s+/g, "-"),
      title: newTitle.trim(),
      score: Number(newScore),
      maxScore: 20,
      coefficient: Math.max(0.5, Number(newCoef) || 1),
      isPredicted: newPredicted,
      isOfficial: !newPredicted,
    };
    setGrades([...grades, item]);
    setNewTitle("");
    toast.success("Grade item added");
  }

  function handlePreviewTimetable() {
    const entries = previewTimetableImport(
      timetableRaw.split("\n").filter(Boolean),
      [{ day: "Monday", startTime: "09:00", title: "Existing Study Block" }]
    );
    setPreviewEntries(entries);
    toast.info(`Previewed ${entries.length} timetable entries (no events created yet)`);
  }

  function handleConfirmTimetable() {
    setImportedCount(previewEntries.length);
    toast.success(`Imported ${previewEntries.length} timetable events`);
  }

  function handleUndoTimetable() {
    setImportedCount(0);
    toast.info("Undid timetable import");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Academic Center</h1>
          <p className="text-sm text-muted-foreground">
            Semesters, deterministic weighted grade & GPA calculator, and conflict-aware timetable import.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => setHiddenForPro(true)}>
          <EyeOff className="h-4 w-4 mr-1" /> Hide for Professional Mode
        </Button>
      </div>

      {/* E09 + E10 Grade & GPA Calculator */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-semibold">Weighted Grade & GPA Calculator (E10)</h2>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={scaleMax === 20 ? "default" : "outline"}
              onClick={() => setScaleMax(20)}
            >
              Scale /20
            </Button>
            <Button
              size="sm"
              variant={scaleMax === 4 ? "default" : "outline"}
              onClick={() => setScaleMax(4)}
            >
              Scale /4
            </Button>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Weighted Average</div>
            <div className="text-2xl font-bold">
              {calc.weightedAverage} / {calc.scaleMax}
            </div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Reference GPA (/4)</div>
            <div className="text-2xl font-bold">{calc.gpaOn4} / 4.0</div>
          </div>
          <div className="rounded-lg border p-3">
            <div className="text-xs text-muted-foreground">Total Coefficient</div>
            <div className="text-2xl font-bold">{calc.totalCoefficient}</div>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">{calc.disclaimer}</p>

        <div className="grid gap-2 sm:grid-cols-5">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Course / Exam title..."
            className="rounded-md border bg-background px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="number"
            value={newScore}
            onChange={(e) => setNewScore(e.target.value)}
            placeholder="Score /20"
            className="rounded-md border bg-background px-3 py-2 text-sm"
          />
          <input
            type="number"
            value={newCoef}
            onChange={(e) => setNewCoef(e.target.value)}
            placeholder="Coef"
            className="rounded-md border bg-background px-3 py-2 text-sm"
          />
          <Button onClick={handleAddGrade}>Add Grade</Button>
        </div>

        <label className="inline-flex items-center gap-2 text-xs text-muted-foreground">
          <input
            type="checkbox"
            checked={newPredicted}
            onChange={(e) => setNewPredicted(e.target.checked)}
          />
          Mark new entry as What-If / Predicted (not official)
        </label>

        <div className="space-y-2">
          {grades.map((g) => (
            <div key={g.id} className="flex items-center justify-between rounded-lg border p-3 text-sm">
              <div>
                <span className="font-medium">{g.title}</span>
                <span className="ml-2 text-xs text-muted-foreground">
                  Coef {g.coefficient}
                </span>
                {g.isPredicted ? (
                  <span className="ml-2 rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
                    Predicted
                  </span>
                ) : (
                  <span className="ml-2 rounded bg-emerald-500/15 px-2 py-0.5 text-xs text-emerald-600 dark:text-emerald-400">
                    Entered
                  </span>
                )}
              </div>
              <span className="font-mono font-semibold">
                {g.score ?? "—"} / {g.maxScore}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* E11 Automatic Timetable Scanning */}
      <section className="rounded-xl border bg-card p-5 space-y-4">
        <div className="flex items-center gap-2">
          <CalendarClock className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Timetable Scan Preview (E11)</h2>
        </div>
        <textarea
          value={timetableRaw}
          onChange={(e) => setTimetableRaw(e.target.value)}
          rows={3}
          className="w-full rounded-md border bg-background px-3 py-2 text-sm font-mono"
          aria-label="Timetable entries"
        />
        <div className="flex flex-wrap gap-2">
          <Button onClick={handlePreviewTimetable}>Preview & Check Conflicts</Button>
          {previewEntries.length > 0 && importedCount === 0 && (
            <Button variant="outline" onClick={handleConfirmTimetable}>
              Confirm Import ({previewEntries.length})
            </Button>
          )}
          {importedCount > 0 && (
            <Button variant="outline" onClick={handleUndoTimetable}>
              <Undo2 className="h-4 w-4 mr-1" /> Undo Import ({importedCount})
            </Button>
          )}
        </div>
        {previewEntries.length > 0 && (
          <div className="space-y-2">
            {previewEntries.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm">
                <div>
                  <span className="font-medium">{entry.course}</span> · {entry.day}{" "}
                  {entry.startTime}–{entry.endTime} ({entry.room})
                </div>
                <div className="flex gap-2">
                  {entry.ambiguous && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-500/15 px-2 py-0.5 text-xs text-amber-600 dark:text-amber-400">
                      <AlertTriangle className="h-3 w-3" /> Ambiguous
                    </span>
                  )}
                  {entry.conflictWith && (
                    <span className="inline-flex items-center gap-1 rounded bg-red-500/15 px-2 py-0.5 text-xs text-red-600 dark:text-red-400">
                      Conflict: {entry.conflictWith}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

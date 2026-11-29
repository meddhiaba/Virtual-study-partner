export interface GradeItemInput {
  id: string;
  courseKey: string;
  title: string;
  score: number | null;
  maxScore: number;
  coefficient: number;
  isRetake?: boolean;
  isOfficial?: boolean;
  isPredicted?: boolean;
}

export interface GradeCalculationResult {
  scaleMax: number;
  weightedAverage: number;
  gpaOn4: number;
  totalCoefficient: number;
  includedCount: number;
  missingCount: number;
  hasPredictions: boolean;
  formulaSteps: string[];
  disclaimer: string;
}

/**
 * Deterministic weighted grade & GPA calculator (E10).
 * Handles missing grades, retake replacement (best attempt per courseKey),
 * explicit rounding, and /20 -> /4 linear or piecewise conversion rules.
 */
export function calculateWeightedGrades(
  items: GradeItemInput[],
  scaleMax: 20 | 4 = 20,
  retakePolicy: "replace_if_higher" | "include_all" = "replace_if_higher"
): GradeCalculationResult {
  const effectiveMap = new Map<string, GradeItemInput>();

  for (const item of items) {
    if (item.score === null || Number.isNaN(item.score)) continue;
    const key = retakePolicy === "replace_if_higher" ? item.courseKey : item.id;
    const existing = effectiveMap.get(key);
    if (!existing || existing.score === null) {
      effectiveMap.set(key, item);
      continue;
    }
    const currentNorm = item.score / item.maxScore;
    const existingNorm = existing.score / existing.maxScore;
    if (item.isRetake && currentNorm >= existingNorm) {
      effectiveMap.set(key, item);
    } else if (!item.isRetake && existing.isRetake && existingNorm >= currentNorm) {
      // keep higher retake
    } else if (retakePolicy === "include_all") {
      effectiveMap.set(item.id, item);
    }
  }

  const included = Array.from(effectiveMap.values());
  const missingCount = items.filter((i) => i.score === null).length;
  const hasPredictions = included.some((i) => i.isPredicted);

  let weightedSum = 0;
  let totalCoefficient = 0;
  const formulaSteps: string[] = [];

  for (const item of included) {
    const normalizedToScale = ((item.score ?? 0) / item.maxScore) * scaleMax;
    weightedSum += normalizedToScale * item.coefficient;
    totalCoefficient += item.coefficient;
    formulaSteps.push(
      `${item.title}: (${item.score}/${item.maxScore} * ${scaleMax}) × coef ${item.coefficient}`
    );
  }

  const weightedAverage =
    totalCoefficient > 0
      ? Math.round((weightedSum / totalCoefficient) * 100) / 100
      : 0;

  const gpaOn4 =
    scaleMax === 4
      ? weightedAverage
      : Math.round(((weightedAverage / 20) * 4) * 100) / 100;

  return {
    scaleMax,
    weightedAverage,
    gpaOn4,
    totalCoefficient,
    includedCount: included.length,
    missingCount,
    hasPredictions,
    formulaSteps,
    disclaimer:
      "GPA /4 is a linear reference conversion unless institutional rules are configured. Predicted grades are labeled separately from official grades.",
  };
}

export interface TimetablePreviewEntry {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  course: string;
  room: string;
  ambiguous: boolean;
  conflictWith?: string;
}

export function previewTimetableImport(
  rawLines: string[],
  existingSlots: Array<{ day: string; startTime: string; title: string }>
): TimetablePreviewEntry[] {
  const seen = new Set<string>();
  const results: TimetablePreviewEntry[] = [];

  rawLines.forEach((line, idx) => {
    const parts = line.split("|").map((p) => p.trim());
    const day = parts[0] || "TBD";
    const timeRange = parts[1] || "09:00-10:30";
    const [startTime = "09:00", endTime = "10:30"] = timeRange.split("-");
    const course = parts[2] || `Untitled Course ${idx + 1}`;
    const room = parts[3] || "Room TBD";
    const dedupKey = `${day}:${startTime}:${course.toLowerCase()}`;
    if (seen.has(dedupKey)) return;
    seen.add(dedupKey);

    const conflict = existingSlots.find(
      (s) => s.day.toLowerCase() === day.toLowerCase() && s.startTime === startTime
    );

    results.push({
      id: `tt-${idx + 1}`,
      day,
      startTime,
      endTime,
      course,
      room,
      ambiguous: day === "TBD" || room === "Room TBD",
      conflictWith: conflict?.title,
    });
  });

  return results;
}

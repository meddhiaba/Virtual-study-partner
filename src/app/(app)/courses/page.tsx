"use client";

import { useState } from "react";
import { BookOpen, Plus, CheckSquare, Square, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { calculateGoalProgress } from "@/lib/productivity/calculations";
import { usePersistentState } from "@/hooks/use-local-crud";

interface CourseItem {
  id: string;
  title: string;
  code: string;
  chapters: Array<{ id: string; title: string; completed: boolean }>;
}

export default function CoursesPage() {
  const [courses, setCourses] = usePersistentState<CourseItem[]>("vsp2:courses", []);
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [chapterInputs, setChapterInputs] = useState<Record<string, string>>({});

  const addCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCourses((prev) => [
      { id: crypto.randomUUID(), title: title.trim(), code: code.trim(), chapters: [] },
      ...prev,
    ]);
    setTitle("");
    setCode("");
    toast.success("Course created");
  };

  const deleteCourse = (courseId: string) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    toast.success("Course deleted");
  };

  const addChapter = (courseId: string) => {
    const ch = (chapterInputs[courseId] ?? "").trim();
    if (!ch) return;
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              chapters: [
                ...c.chapters,
                { id: crypto.randomUUID(), title: ch, completed: false },
              ],
            }
          : c
      )
    );
    setChapterInputs((prev) => ({ ...prev, [courseId]: "" }));
  };

  const toggleChapter = (courseId: string, chapterId: string) => {
    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId
          ? {
              ...c,
              chapters: c.chapters.map((ch) =>
                ch.id === chapterId ? { ...ch, completed: !ch.completed } : ch
              ),
            }
          : c
      )
    );
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Courses &amp; Curriculum</h1>
        <p className="text-sm text-muted-foreground">
          Organize subjects, chapters, and completion progress.
        </p>
      </div>

      <form onSubmit={addCourse} className="flex flex-col sm:flex-row gap-2 max-w-xl">
        <Input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Code (e.g. CS301)"
          className="sm:w-36"
          aria-label="Course code"
        />
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Course title (e.g. Operating Systems)"
          aria-label="Course title"
        />
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Add Course
        </Button>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        {courses.length === 0 ? (
          <Card className="md:col-span-2">
            <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <BookOpen className="h-8 w-8 mb-2 opacity-50" />
              No courses added yet. Create your first course above.
            </CardContent>
          </Card>
        ) : (
          courses.map((course) => {
            const pct = calculateGoalProgress(course.chapters);
            return (
              <Card key={course.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{course.title}</CardTitle>
                    <div className="flex items-center gap-1.5">
                      {course.code && <Badge>{course.code}</Badge>}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => deleteCourse(course.id)}
                        aria-label={`Delete ${course.title}`}
                      >
                        <Trash2 className="h-4 w-4 text-error" />
                      </Button>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                    <span>Completion</span>
                    <span className="font-mono">{pct}%</span>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ul className="space-y-1.5">
                    {course.chapters.map((ch) => (
                      <li key={ch.id}>
                        <button
                          type="button"
                          onClick={() => toggleChapter(course.id, ch.id)}
                          className="flex items-center gap-2 text-sm cursor-pointer"
                        >
                          {ch.completed ? (
                            <CheckSquare className="h-4 w-4 text-success" />
                          ) : (
                            <Square className="h-4 w-4 text-muted-foreground" />
                          )}
                          <span className={ch.completed ? "line-through text-muted-foreground" : ""}>
                            {ch.title}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="flex gap-2">
                    <Input
                      value={chapterInputs[course.id] ?? ""}
                      onChange={(e) =>
                        setChapterInputs((prev) => ({
                          ...prev,
                          [course.id]: e.target.value,
                        }))
                      }
                      placeholder="Add chapter..."
                      className="h-8 text-xs"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => addChapter(course.id)}
                    >
                      Add
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}

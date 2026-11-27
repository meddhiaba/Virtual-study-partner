"use client";

import { useState } from "react";
import { FileText, Plus, Search, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface NoteItem {
  id: string;
  title: string;
  folder: string;
  tags: string[];
  content: string;
}

export default function NotesPage() {
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [newTitle, setNewTitle] = useState("");

  const activeNote = notes.find((n) => n.id === selectedId) ?? null;

  const createNote = (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    const item: NoteItem = {
      id: crypto.randomUUID(),
      title,
      folder: "General",
      tags: ["study"],
      content: "",
    };
    setNotes((prev) => [item, ...prev]);
    setSelectedId(item.id);
    setNewTitle("");
  };

  const updateActiveContent = (content: string) => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, content } : n))
    );
  };

  const filtered = notes.filter(
    (n) =>
      n.title.toLowerCase().includes(search.toLowerCase()) ||
      n.content.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Notes Editor</h1>
        <p className="text-sm text-muted-foreground">
          Markdown-ready study notes with folders, tags, and instant search.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader className="space-y-3 pb-3">
            <form onSubmit={createNote} className="flex gap-2">
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New note title..."
                aria-label="New note title"
              />
              <Button type="submit" size="icon" aria-label="Create note">
                <Plus className="h-4 w-4" />
              </Button>
            </form>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="pl-8"
                aria-label="Search notes"
              />
            </div>
          </CardHeader>
          <CardContent className="space-y-1.5">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-xs text-muted-foreground">
                No notes yet. Create your first note above.
              </p>
            ) : (
              filtered.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelectedId(n.id)}
                  className={`w-full rounded-lg border p-2.5 text-left text-sm transition-colors cursor-pointer ${
                    n.id === activeNote?.id
                      ? "border-primary bg-primary/10"
                      : "border-border hover:bg-surface-muted"
                  }`}
                >
                  <div className="font-medium truncate">{n.title}</div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Tag className="h-3 w-3" />
                    <span>{n.folder}</span>
                  </div>
                </button>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-8">
          {activeNote ? (
            <>
              <CardHeader className="flex flex-row items-center justify-between border-b border-border pb-3">
                <CardTitle>{activeNote.title}</CardTitle>
                <Badge variant="success">Autosaved</Badge>
              </CardHeader>
              <CardContent className="pt-4">
                <textarea
                  value={activeNote.content}
                  onChange={(e) => updateActiveContent(e.target.value)}
                  placeholder="Write your study notes in Markdown..."
                  className="min-h-[360px] w-full resize-y rounded-lg border border-border bg-background p-3 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </CardContent>
            </>
          ) : (
            <CardContent className="flex flex-col items-center justify-center py-24 text-center text-sm text-muted-foreground">
              <FileText className="h-8 w-8 mb-2 opacity-50" />
              Select or create a note to start writing.
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}

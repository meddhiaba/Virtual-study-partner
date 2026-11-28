"use client";

import { useState } from "react";
import { Users, Plus, Lock, Globe, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";

interface StudyGroup {
  id: string;
  name: string;
  visibility: "public" | "private";
  members: number;
}

export default function GroupsPage() {
  const [groups, setGroups] = usePersistentState<StudyGroup[]>("vsp2:groups", []);
  const [name, setName] = useState("");
  const [visibility, setVisibility] = useState<"public" | "private">("private");

  const createGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setGroups((prev) => [
      { id: crypto.randomUUID(), name: name.trim(), visibility, members: 1 },
      ...prev,
    ]);
    setName("");
    toast.success("Study group created");
  };

  const deleteGroup = (id: string) => {
    setGroups((prev) => prev.filter((g) => g.id !== id));
    toast.success("Study group deleted");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Study Groups</h1>
        <p className="text-sm text-muted-foreground">
          Create public or private study groups with role-based resource sharing.
        </p>
      </div>

      <form onSubmit={createGroup} className="flex flex-col sm:flex-row gap-2 max-w-xl">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Group name (e.g. Algorithms Study Cohort)"
          aria-label="Group name"
        />
        <select
          aria-label="Group visibility"
          value={visibility}
          onChange={(e) => setVisibility(e.target.value as "public" | "private")}
          className="h-9 rounded-lg border border-border bg-surface px-3 text-sm"
        >
          <option value="private">Private</option>
          <option value="public">Public</option>
        </select>
        <Button type="submit" className="gap-1.5 shrink-0">
          <Plus className="h-4 w-4" />
          Create Group
        </Button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {groups.length === 0 ? (
          <Card className="sm:col-span-2 lg:col-span-3">
            <CardContent className="flex flex-col items-center py-10 text-center text-sm text-muted-foreground">
              <Users className="h-8 w-8 mb-2 opacity-50" />
              No study groups yet. Create a group above to invite collaborators.
            </CardContent>
          </Card>
        ) : (
          groups.map((g) => (
            <Card key={g.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>{g.name}</CardTitle>
                  <div className="flex items-center gap-1">
                    <Badge
                      variant={g.visibility === "public" ? "success" : "secondary"}
                      className="gap-1"
                    >
                      {g.visibility === "public" ? (
                        <Globe className="h-3 w-3" />
                      ) : (
                        <Lock className="h-3 w-3" />
                      )}
                      {g.visibility}
                    </Badge>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => deleteGroup(g.id)}
                      aria-label={`Delete ${g.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-error" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">
                {g.members} member{g.members === 1 ? "" : "s"}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

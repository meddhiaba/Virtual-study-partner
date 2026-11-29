"use client";

import { useState } from "react";
import { WifiOff, RefreshCw, Trash2, CheckCircle2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  getOfflinePartitionKey,
  reconcileOfflineMutation,
  type OfflineMutation,
} from "@/services/offline-sync/sync-engine";

const USER_ID = "local-user";
const WORKSPACE_ID = "default-workspace";
const PARTITION_KEY = getOfflinePartitionKey(USER_ID, WORKSPACE_ID);
const EMPTY_QUEUE: OfflineMutation[] = [];

export function OfflineSyncView() {
  const [queue, setQueue] = usePersistentState<OfflineMutation[]>(PARTITION_KEY, EMPTY_QUEUE);
  const [noteTitle, setNoteTitle] = useState("");
  const [simulateRevoked, setSimulateRevoked] = useState(false);

  const handleQueueEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim()) return;
    const mutation: OfflineMutation = {
      clientMutationId: `mut-${Date.now()}`,
      userId: USER_ID,
      workspaceId: WORKSPACE_ID,
      entityType: "note",
      entityId: "note-offline-1",
      baseVersion: 1,
      payload: { title: noteTitle.trim() },
      queuedAt: new Date().toISOString(),
    };
    setQueue([mutation, ...queue]);
    setNoteTitle("");
    toast.success("Queued offline edit in partitioned outbox");
  };

  const handleSyncAll = () => {
    if (queue.length === 0) return;
    const appliedIds = new Set<string>();
    let applied = 0;
    let rejected = 0;

    for (const mut of queue) {
      const res = reconcileOfflineMutation({
        mutation: mut,
        alreadyAppliedIds: appliedIds,
        hasWorkspaceAccess: !simulateRevoked,
        serverVersion: 1,
      });
      if (res.status === "applied") {
        appliedIds.add(mut.clientMutationId);
        applied += 1;
      } else {
        rejected += 1;
      }
    }

    if (rejected > 0) {
      toast.error(`${rejected} mutation(s) rejected (revoked permissions or conflict)`);
    } else {
      setQueue([]);
      toast.success(`Synced ${applied} offline mutation(s) idempotently`);
    }
  };

  const handleLogoutCleanup = () => {
    setQueue([]);
    toast.info("Cleared partitioned offline cache & outbox");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
            <WifiOff className="size-6 text-primary" />
            Advanced Offline Mode & Sync
          </h1>
          <p className="text-sm text-muted-foreground">
            Partitioned offline outbox for notes, tasks, and flashcards. AI chat, live meetings, and web research remain online-only.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={simulateRevoked ? "destructive" : "outline"}
            onClick={() => setSimulateRevoked(!simulateRevoked)}
          >
            {simulateRevoked ? "Access: Revoked" : "Access: Active"}
          </Button>
          <Button size="sm" variant="ghost" onClick={handleLogoutCleanup}>
            <Trash2 className="size-4 mr-1" /> Clear Cache
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Supported Offline vs Online-Only</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-4 text-emerald-500" />
              <span>Notes, Tasks, Flashcard Reviews, Cached Courses</span>
            </div>
            <div className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-500" />
              <span>AI Agents, LiveKit Meetings, Web Research, OAuth Sync (Online-Only)</span>
            </div>
            <p className="text-xs text-muted-foreground pt-1">Partition Key: {PARTITION_KEY}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Queue Offline Mutation</CardTitle>
            <CardDescription>Simulates an offline note edit with idempotency key</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleQueueEdit} className="flex gap-2">
              <Input
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Offline note update..."
                aria-label="Offline note update"
              />
              <Button type="submit">Queue</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Outbox Queue ({queue.length})</CardTitle>
          <Button size="sm" onClick={handleSyncAll} disabled={queue.length === 0}>
            <RefreshCw className="size-3.5 mr-1.5" /> Reconcile & Sync
          </Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {queue.length === 0 ? (
            <p className="text-sm text-muted-foreground">Outbox is empty — all changes synced.</p>
          ) : (
            queue.map((m) => (
              <div key={m.clientMutationId} className="flex items-center justify-between rounded-xl border border-border px-3 py-2 text-sm">
                <span>{String(m.payload.title ?? m.entityId)}</span>
                <Badge variant="secondary">v{m.baseVersion} • {m.entityType}</Badge>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

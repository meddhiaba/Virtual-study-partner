"use client";

import { Plug, RefreshCw, Unplug, CheckCircle2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePersistentState } from "@/hooks/use-local-crud";
import {
  FIRST_PARTY_CONNECTORS,
  disconnectConnectorAccount,
  runConnectorSync,
  type ConnectedAccount,
  type ConnectorCatalogItem,
} from "@/services/connectors/connector-service";

const WORKSPACE_ID = "default-workspace";
const EMPTY_ACCOUNTS: ConnectedAccount[] = [];

export function IntegrationMarketplaceView() {
  const [accounts, setAccounts] = usePersistentState<ConnectedAccount[]>(
    "vsp_connector_accounts",
    EMPTY_ACCOUNTS
  );

  const handleConnect = (item: ConnectorCatalogItem) => {
    if (!item.configuredInEnv) {
      toast.info(
        `${item.name} OAuth credentials are not configured in this environment. Use ICS export or configure OAuth env vars.`
      );
      return;
    }
    const existing = accounts.find((a) => a.connectorId === item.id);
    const next: ConnectedAccount = {
      id: existing?.id ?? `conn-${item.id}`,
      connectorId: item.id,
      workspaceId: WORKSPACE_ID,
      accountLabel: "Authorized Workspace Account",
      grantedScopes: item.requestedScopes,
      status: "connected",
      syncHealth: "healthy",
      lastSyncedAt: new Date().toISOString(),
    };
    setAccounts([next, ...accounts.filter((a) => a.connectorId !== item.id)]);
    toast.success(`Connected ${item.name}`);
  };

  const handleDisconnect = (connectorId: ConnectorCatalogItem["id"]) => {
    setAccounts(
      accounts.map((a) => (a.connectorId === connectorId ? disconnectConnectorAccount(a) : a))
    );
    toast.info("Connector disconnected and access revoked");
  };

  const handleSync = (connectorId: ConnectorCatalogItem["id"]) => {
    const account = accounts.find((a) => a.connectorId === connectorId);
    if (!account) return;
    const res = runConnectorSync(account);
    if (!res.ok) {
      toast.error(res.reason);
      return;
    }
    setAccounts(
      accounts.map((a) =>
        a.connectorId === connectorId ? { ...a, lastSyncedAt: res.syncedAt } : a
      )
    );
    toast.success("Sync completed");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight flex items-center gap-2">
          <Plug className="size-6 text-primary" />
          Integration Marketplace
        </h1>
        <p className="text-sm text-muted-foreground">
          First-party connectors with least-privilege scopes, sync health, and instant revocation.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {FIRST_PARTY_CONNECTORS.map((item) => {
          const account = accounts.find((a) => a.connectorId === item.id);
          const isConnected = account?.status === "connected";

          return (
            <Card key={item.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <CardTitle className="text-base">{item.name}</CardTitle>
                    <CardDescription>{item.category}</CardDescription>
                  </div>
                  <Badge variant={isConnected ? "default" : "secondary"}>
                    {isConnected ? "Connected" : account?.status === "revoked" ? "Revoked" : item.configuredInEnv ? "Available" : "Env Required"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">{item.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {item.requestedScopes.map((scope) => (
                    <Badge key={scope} variant="secondary" className="text-[11px]">
                      {scope}
                    </Badge>
                  ))}
                </div>
                {account && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {isConnected ? (
                      <CheckCircle2 className="size-3.5 text-emerald-500" />
                    ) : (
                      <AlertCircle className="size-3.5 text-amber-500" />
                    )}
                    <span>
                      Status: {account.status} • Health: {account.syncHealth}
                    </span>
                  </div>
                )}
                <div className="flex gap-2 pt-1">
                  {isConnected ? (
                    <>
                      <Button size="sm" variant="outline" onClick={() => handleSync(item.id)}>
                        <RefreshCw className="size-3.5 mr-1" /> Sync Now
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDisconnect(item.id)}>
                        <Unplug className="size-3.5 mr-1 text-destructive" /> Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button size="sm" onClick={() => handleConnect(item)}>
                      Connect {item.name}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

export interface ConnectorCatalogItem {
  id: "google_calendar" | "github" | "google_drive" | "microsoft_outlook";
  name: string;
  category: string;
  description: string;
  requestedScopes: string[];
  configuredInEnv: boolean;
}

export interface ConnectedAccount {
  id: string;
  connectorId: ConnectorCatalogItem["id"];
  workspaceId: string;
  accountLabel: string;
  grantedScopes: string[];
  status: "connected" | "revoked";
  syncHealth: "healthy" | "paused";
  lastSyncedAt?: string;
}

export const FIRST_PARTY_CONNECTORS: ConnectorCatalogItem[] = [
  {
    id: "google_calendar",
    name: "Google Calendar",
    category: "Calendar & Scheduling",
    description: "Two-way event sync and conflict detection (with ICS fallback).",
    requestedScopes: ["calendar.events.readonly", "calendar.events"],
    configuredInEnv: false,
  },
  {
    id: "github",
    name: "GitHub",
    category: "Developer & Learning",
    description: "Read-only repository tree, dependency mapping, and architecture diagrams.",
    requestedScopes: ["repo:read"],
    configuredInEnv: true,
  },
  {
    id: "google_drive",
    name: "Google Drive",
    category: "Documents",
    description: "Import study PDFs and slides into your Personal Knowledge Base.",
    requestedScopes: ["drive.readonly"],
    configuredInEnv: false,
  },
  {
    id: "microsoft_outlook",
    name: "Microsoft Outlook",
    category: "Calendar & Scheduling",
    description: "Sync academic and team calendar schedules.",
    requestedScopes: ["Calendars.Read"],
    configuredInEnv: false,
  },
];

export function verifyOAuthCallbackState(expectedState: string, receivedState: string): boolean {
  return Boolean(expectedState && receivedState && expectedState === receivedState);
}

export function disconnectConnectorAccount(account: ConnectedAccount): ConnectedAccount {
  return {
    ...account,
    status: "revoked",
    syncHealth: "paused",
  };
}

export function runConnectorSync(
  account: ConnectedAccount
): { ok: true; syncedAt: string } | { ok: false; reason: string } {
  if (account.status !== "connected") {
    return { ok: false, reason: "Connector access has been revoked. Reconnect to sync." };
  }
  return { ok: true, syncedAt: new Date().toISOString() };
}

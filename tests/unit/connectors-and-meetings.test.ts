import { describe, expect, it } from "vitest";
import {
  verifyOAuthCallbackState,
  disconnectConnectorAccount,
  runConnectorSync,
  type ConnectedAccount,
} from "@/services/connectors/connector-service";
import {
  parseTranscriptWithConsent,
  summarizeMeetingTranscript,
} from "@/services/meetings/meeting-intelligence-service";

describe("Phase 13 — Integration Marketplace", () => {
  it("validates OAuth state and blocks sync after disconnect/revocation", () => {
    expect(verifyOAuthCallbackState("state-123", "state-123")).toBe(true);
    expect(verifyOAuthCallbackState("state-123", "tampered")).toBe(false);

    const account: ConnectedAccount = {
      id: "acc-1",
      connectorId: "github",
      workspaceId: "ws-1",
      accountLabel: "meddhiaba",
      grantedScopes: ["repo:read"],
      status: "connected",
      syncHealth: "healthy",
    };

    expect(runConnectorSync(account).ok).toBe(true);
    const revoked = disconnectConnectorAccount(account);
    expect(revoked.status).toBe("revoked");
    expect(runConnectorSync(revoked).ok).toBe(false);
  });
});

describe("Phase 13 — AI Meeting Assistant", () => {
  it("blocks transcription before consent and links action items to timestamped evidence", () => {
    expect(() =>
      parseTranscriptWithConsent({
        consentGranted: false,
        rawTranscript: "[00:10] Alice: Action: Review slides.",
      })
    ).toThrow(/consent is required/i);

    const segments = parseTranscriptWithConsent({
      consentGranted: true,
      rawTranscript:
        "[00:15] Alice: We agreed to ship on Monday.\n[00:42] Bob: Action: Prepare flashcard deck.",
    });
    expect(segments).toHaveLength(2);

    const summary = summarizeMeetingTranscript(segments);
    expect(summary.decisions).toHaveLength(1);
    expect(summary.proposedActions).toHaveLength(1);
    expect(summary.proposedActions[0].timestampLabel).toBe("00:42");
    expect(summary.proposedActions[0].evidenceSegmentId).toBe("seg-2");
    expect(summary.proposedActions[0].approved).toBe(false);
  });
});

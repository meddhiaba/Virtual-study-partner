# VSP 3.0 Integration Marketplace & Connectors (`docs/CONNECTORS.md`)

## 1. First-Party Catalog
- **Google Calendar:** OAuth 2.0 (least-privilege calendar scope), two-way sync + ICS fallback.
- **GitHub:** Public repos + OAuth-authorized private repos (read-only static analysis).
- **Extensible Adapters:** Google Drive, Microsoft Outlook (scaffolded with documented credential requirements).

## 2. Security & Lifecycle
- OAuth tokens stored server-side only with restricted access (`connector_accounts`).
- State/PKCE validation on callbacks, webhook signature verification, and immediate token revocation on disconnect.
- No arbitrary unreviewed third-party code or user-supplied MCP server execution in V3.

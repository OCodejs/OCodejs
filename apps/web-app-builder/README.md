# OCodejs Web App Builder

An isolated Next.js application package for the OCodejs browser IDE / web application builder. It is added under `apps/web-app-builder` so the existing `ocode-js` utility package, exports, and release workflow remain unchanged.

## Product scope

- Browser IDE: project explorer, editor, terminal panel, live preview, responsive device preview.
- AI coding assistant: generate plans, propose file changes, explain code, and apply reviewed patches.
- App targets: SPA, PWA, and server-rendered/dynamic web applications.
- Imports: GitHub repositories and Figma designs, with explicit user authorization.
- Platform services: project database, authentication, environment variables, deployment and audit history.
- Voice: optional ElevenLabs conversational interface for hands-free assistant interaction.

## Integration boundaries

### Morphic

The connected private repository `opeclax-sandbox/morphic-ai-answer-engine-generative-ui` is an AI search and Generative UI application, not a builder API. Its current `/api/chat` route is session-, cookie-, usage-limit-, and provider-aware. It must not be treated as an unauthenticated generic API or called with browser-exposed service credentials.

The intended integration is a versioned server-to-server adapter that reuses Morphic's research/search and Generative UI capabilities while keeping builder project operations in OCodejs. Before enabling it, implement and test a scoped service identity, tenant/user mapping, request signing, quotas, streaming protocol, and an allowlisted tool contract. Until then, the UI reports Morphic as not connected.

### ElevenLabs

ElevenLabs is an optional voice interaction layer, not the source of truth for code generation, repository writes, deployment, or database administration. The server must create signed/session credentials and map approved voice intents to the same permission-checked builder API used by the text assistant. API keys must remain server-side. Voice-triggered file changes, imports, and deployments require the same review/confirmation gates as UI actions.

### GitHub and Figma

Use GitHub App installation or OAuth with least-privilege repository scopes. Imports must be read-only by default; branch creation and commits require explicit user action. Figma import must use OAuth and the official API, preserving source file references and mapping nodes to editable components.

### Database and authentication

Use a tenant-aware PostgreSQL schema with per-project ownership, row-level security, audit records, and migrations. Keep authentication provider-neutral behind an adapter; do not assume credentials or a database already exist. Secrets and environment variables are server-side only.

## Current implementation status

This branch adds an isolated Next.js app package, initial IDE shell, styling, and a health endpoint that explicitly reports all external integrations as unconfigured. It is a foundation scaffold, not a completed or production-ready builder. No cloud resources, OAuth apps, database, API keys, or production deployment have been created.

## Local development

Requires Node.js 22+.

```sh
cd apps/web-app-builder
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Planned implementation sequence

1. Complete IDE shell and workspace state model.
2. Add isolated preview/runtime with resource limits and no host filesystem access.
3. Add project file API, snapshots, patch review, undo, and audit trail.
4. Implement Morphic service adapter after agreeing and testing the service-auth contract.
5. Implement GitHub import/export and Figma import.
6. Add PostgreSQL persistence, tenant-aware auth, and project permissions.
7. Add deployment adapters and SPA/PWA/server-rendered build pipelines.
8. Add ElevenLabs voice sessions and permission-mapped client tools.
9. Add end-to-end, security, abuse, and integration tests before production rollout.

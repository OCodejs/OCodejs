# OCodejs Web App Builder

An isolated Next.js application package for the OCodejs browser IDE / web app builder. It does not alter the root utility package or its release configuration.

## Current implementation

- Initial browser IDE shell and preview scaffold.
- Server-side PostgreSQL workspace layer: create/list projects and list/read/write/delete project files.
- Tenant context is accepted only through a server-to-server HMAC assertion. The secret must remain in a trusted backend; do not call these routes directly from browser code.
- PostgreSQL migration enables and forces row-level security for project, file, and audit tables.
- File paths reject absolute paths, traversal segments, backslashes and NUL; individual file content is capped at 1 MiB.
- File and project mutations create audit events.

This is an implementation stage, not a production-ready builder. No database has been provisioned, no migration has been applied, and no database-backed tenant-isolation test or build has been run from this connector session. Run `npm run test:tenant-isolation` with `DATABASE_URL_TEST` set to a dedicated test database and a non-owner runtime role after applying both migrations.

## Workspace API

All routes require these headers from a trusted server-side gateway:

- `x-builder-tenant-id`: tenant UUID resolved by the gateway after authenticating the user.
- `x-builder-timestamp`: Unix timestamp in seconds, accepted within five minutes.\n- `x-builder-request-id`: a fresh UUID for every request; the database rejects a repeated `(tenant_id, request_id)`.
- `x-builder-signature`: lowercase/uppercase hex HMAC-SHA256 of `timestamp.tenantId.requestId.HTTP_METHOD.pathname` using `BUILDER_INTERNAL_API_SECRET`.

Endpoints:

- `GET /api/projects` — list projects for the authenticated tenant.
- `POST /api/projects` — create a project with JSON body `{ "name": "..." }
- `GET /api/projects/:projectId/files` — list file metadata.
- `GET /api/projects/:projectId/files?path=src%2Fpage.tsx` — read one file.
- `PUT /api/projects/:projectId/files` — write JSON body `{ "path": "src/page.tsx", "content": "..." }
- `DELETE /api/projects/:projectId/files?path=src%2Fpage.tsx` — delete one file.

The gateway must derive tenant identity from its authenticated session; it must never accept an arbitrary tenant ID from an untrusted browser. Use a dedicated PostgreSQL runtime role that does not own the tables and does not have BYPASSRLS. Apply migrations with a separate migration role. Every request ID is consumed in a PostgreSQL transaction before the route executes; a repeated ID is rejected. The nonce table is tenant-scoped by RLS and retains IDs for ten minutes. If the nonce store is unavailable, authorization fails closed with HTTP 503. The gateway must generate a cryptographically random UUID for each request and sign it.

## Database setup

Requires Node.js 22+ and PostgreSQL 15+ (Neon PostgreSQL is suitable). Configure `DATABASE_URL`, `DATABASE_SSL=require`, and `BUILDER_INTERNAL_API_SECRET`. Apply `db/migrations/001_workspace.sql` and `db/migrations/002_request_replay.sql` with a migration role before enabling routes. Do not use an owner/superuser connection as the runtime role because it can bypass row-level security.

## Integration boundaries

### Morphic

The connected Morphic repository is an AI search and Generative UI app, not an unauthenticated builder API. Its existing chat route is session/cookie/usage-aware. A versioned server-to-server adapter, scoped identity, user/tenant mapping, streaming contract, quotas and allowlisted tools are still required.

### ElevenLabs

ElevenLabs is an optional voice interface, not the source of truth for code generation or deployment. Voice actions must use the same permission-checked builder APIs and confirmation gates as text actions. Credentials and session creation stay server-side.

### GitHub and Figma

Imports should be read-only by default and use least-privilege OAuth/App scopes. Repository writes require explicit user approval. Figma import should use the official API and preserve source references.

### Runtime and publishing

The current preview is a static scaffold, not an execution sandbox. A separate isolated runtime with resource/network limits, ephemeral filesystem, no host secrets, and explicit build artifact handoff remains to be implemented. SPA, PWA and dynamic web publishing are not yet implemented.

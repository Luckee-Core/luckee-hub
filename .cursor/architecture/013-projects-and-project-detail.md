# 013 — Projects and project detail

## Status

Accepted

## Context

The dev hub listed studios at `/` in `packages/dev-hub`. Users need a projects list and a per-project control plane following ADR 008 detail routing (`{entity}-detail-page`).

## Decision

### Routes

- `/` → redirect to `/projects`
- `/projects` → `src/packages/projects/`
- `/project-detail-page` → `src/packages/project-detail-page/` (static route; `currentProject` in Redux)

### Packages

```text
src/packages/projects/              # list table, header, row actions
src/packages/project-detail-page/   # summary + Overview / Environment / Local database tabs (ADR 024)
src/components/terminal-sidebar/     # app-wide terminal sidebar (ADR 025)
```

Layout exception (this pass): existing `packages/projects/actions/`, `packages/project-detail-page/actions/`, and `packages/projects/index.ts` + `projects.tsx` stay. New packages follow ADRs 002 / 005 / 017.

### Catalog load

[`AppShell`](../../src/components/app-shell/index.tsx) dispatches `initializeAppThunk` (ADR 025), which owns the first catalog load (`loadHubConfigThunk`, non-live `loadProjectsThunk`, full terminal sync). Visiting `/projects` does not reload the catalog. Reloading `/project-detail-page` still restores terminal tabs.

Live Refresh (`refreshProjectsThunk({ reconnectTerminals: true })`) probes ports, syncs terminals, bumps `terminalSidebarBuilder.connectionEpoch`, and copies `hookStatus`, `webUrl`, `apiPort`, `enabled`, and `postgresActiveConsumer` onto `currentProject` when they differ.

### Redux

- Dump: `projects` (`Record<projectId, HubProject>`)
- Dump: `terminalSessions` (`Record<sessionId, TerminalSession>`)
- Dump: `localDatabaseProbes` (`Record<projectId, LocalDatabaseProbe>`)
- Dump: `supabaseProbes` (`Record<projectId, SupabaseProbe>`) — booleans only, no secrets
- Dump: `runningJobs` (`Record<projectId, jobId>`)
- Builder: `projectsBuilder` — list/terminal/local-DB/Supabase UI flags and `terminalSessionOrder` only (primitives)
- Current: `currentProject` — full `HubProject`; `id === ''` means none selected

Detail packages read **`currentProject`** (whole slice per ADR 001). Lead Studio shows **Supabase** panel when `supabaseSupported` (keys upserted to express `.env` via Hub Express). Hub asks only for the project URL and service role key (never the DB password, never writes `DATABASE_URL`); once configured it checks the registry's `expectedTables` through the Supabase REST API with the service key. See [docs/tabs/supabase.md](../../docs/tabs/supabase.md).

- Thunks: `src/store/thunks/projects/` — `setCurrentProjectThunk` hydrates `currentProject` from dump before navigation
- API: `src/api/projects/`

### Catalog

The projects list loads **`GET /api/projects`** from hub Express (`loadProjectsThunk`). The catalog is built live from Code Control when the studio gateway is up; when it is down, the server falls back to cache / `hub.local.json` and shows an amber **`catalogWarning`** so you can still **Play** the main gateway. Builder: `catalogWarning`. Server: hub Express ADR 038.

**Add from Code Control** (projects header) opens a modal of active Code Control systems not yet in the hub. **Add** calls `POST /api/code-control/software-systems/:id/add` (appends to hub Express `data/hub-catalog-ids.json`) and reloads projects; **Add & set up** then runs Setup. State: `codeControlSystems` dump, `codeControlImportBuilder`, `store/thunks/code-control-import/`.

### Navigation

- Row click → `setCurrentProjectThunk` → await `200` → `/project-detail-page` (ADR 008)
- `setCurrentProjectThunk` sets `currentProject`, breadcrumbs (Projects → name), resets local-DB / Supabase builder state, and probes supported panels (not from detail-page `useEffect`)
- Detail page is presentational: reads `currentProject` only; no remount loads of hub config / project list (shell already loaded them)

## Related

- [011 – Dev hub feature](./011-dev-hub-feature.md) (superseded for list/detail routing)
- [012 – Terminal dock UI](./012-terminal-dock-ui.md)
- [008 – Detail page routing](./008-detail-page-routing.md)

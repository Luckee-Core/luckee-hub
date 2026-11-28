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

### Add from Code Control

Header button **Add from Code Control** → `openCodeControlImportModalThunk` → `CodeControlImportModal` (`src/packages/projects/code-control-import-modal/`). Dump `codeControlSystems` (`Record<softwareSystemId, CodeControlCatalogItem>`), builder `codeControlImportBuilder` (modal, load status, importing id, message). `importCodeControlSystemThunk(id, { setupAfter })` imports, reloads projects and the list, and with `setupAfter` closes the modal and runs `setupProjectThunk`. API: `src/api/code-control/`. Server side: hub Express ADR 036.

### Navigation

- Row click → `setCurrentProjectThunk` → await `200` → `/project-detail-page` (ADR 008)
- `setCurrentProjectThunk` sets `currentProject`, breadcrumbs (Projects → name), resets local-DB / Supabase builder state, and probes supported panels (not from detail-page `useEffect`)
- Detail page is presentational: reads `currentProject` only; no remount loads of hub config / project list (shell already loaded them)

## Related

- [011 – Dev hub feature](./011-dev-hub-feature.md) (superseded for list/detail routing)
- [012 – Terminal dock UI](./012-terminal-dock-ui.md)
- [008 – Detail page routing](./008-detail-page-routing.md)

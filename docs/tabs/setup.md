# Setup tab

Shown for **every** project, between Overview and Repos (web ADR 027). Each card is one hub setup stage (hub-express ADR 040). Cards are checked when the project opens and after every run.

## Stages

| # | Stage | Ready when | Run does |
|---|-------|-----------|----------|
| 1 | Repos | Every repo cloned and installed, workspace file and `hub.local.json` paths | Clone into `luckee/`, `npm install` |
| 2 | Database | Postgres up; storage `.env` `DATABASE_URL` → `{project_snake}`; no pending migrations | Start Postgres, set `DATABASE_URL`, `npm run db:apply-migrations` (schema + seeds, tracked in `schema_migrations`) |
| 3 | Environment | Hub wiring keys set in each repo `.env`; spawn folders exist | Copy `.env.example` when there is no `.env`, set the wiring keys. Empty keys only a person can fill (e.g. an AI key) show as warnings |
| 4 | Main gateway | Project registered on the main gateway with its 3 session tables, no drift | `PUT /api/dispatcher/project-registrations/:id` (needs `MAIN_GATEWAY_ADMIN_SECRET` in the hub `.env`) |
| 5 | Verify | The last verify passed | Read-only checks through `:3010`: gateway health, registration, `/{p}/api/storage/health` and `/meta`, exposed catalog, `/{p}/api/health` |
| 6 | Call from your laptop | Verify passed | — (see the handoff panel) |

**Run all stages** runs 1–5 in order and stops at the first failure. Each stage's **Run** runs only that stage. Running a stage again changes nothing when it is already ready. The **Setup** button on the projects page runs all stages too.

## Call from your laptop

For projects with a dispatcher, the handoff panel shows:
- the base URL (the gateway's `DISPATCHER_PUBLIC_BASE_URL`, e.g. `http://10.0.0.28:3010`);
- the `/{projectId}/api/...` paths;
- the `x-dispatcher-gate-secret` header;
- sample curls;
- every exposed endpoint.

The secret value is never shown: it is `DISPATCHER_GATE_SECRET` from the hub `.env`. A warning appears when your laptop IP may not be in the gateway's `DISPATCHER_ALLOWED_CLIENT_IPS`.

**Try** sends one real call through the main gateway, so a POST can change data.

## Code

- UI: `src/packages/project-detail-page/setup/`
- State: `setupStageProbes`, `setupHandoffs`, `setupStagesBuilder`; thunks in `src/store/thunks/setup-stages/`
- Hub Express: `src/services/setup-*`, `src/services/project-setup/`

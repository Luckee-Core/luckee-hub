# 027 — Setup stages tab

## Status

Accepted (2026-12-13)

## Context

Hub Express now runs Setup as separate stages (hub-express ADR 040):
1. repos;
2. database;
3. env;
4. main gateway;
5. verify;
6. a laptop handoff.

Each stage can be probed and run on its own. The project detail page needs to show where a project stands, run one stage or all of them, and tell the person how to call the project from another device.

## Decision

- **Tabs:** the project detail page has **Overview | Setup | Repos** (amends ADR 024). The Setup tab's dot is `checking` until probed, `ready` when every stage is ready, otherwise `attention`.
- **Package `src/packages/project-detail-page/setup/`:**
  - `stage-card/`: status, summary, `blockedBy` note, and checks. While a job runs, it shows the job's steps for that stage (`SetupJobStep.stageId`). It has a Run / Run again button.
  - `run-all-button/`: Run all stages and Check again, plus the job's latest message.
  - `handoff-panel/`: shown only for projects with a dispatcher repo. It covers the base URL, path pattern, header, where the secret lives (never its value), copyable sample curls, warnings (loopback base URL, client IP allowlist, verify not passed) and the exposed endpoints. Clicking an endpoint fills the **Try** form, which sends one call through the main gateway only when the person presses Send.
- **API layer:** `src/api/setup-stages/client.ts` has `getSetupStagesApi`, `runSetupStagesApi(projectId, stages?)`, `getSetupHandoffApi` and `trySetupHandoffEndpointApi`.
- **State (ADR 001, no selectors):**
  - dumps `setupStageProbes` (`Record<projectId, SetupStageProbe[]>`) and `setupHandoffs` (`Record<projectId, SetupHandoff>`);
  - builder `setupStagesBuilder`: probe status, the running job (`runJobId`, `runTarget`, `runSteps`), handoff status and the Try form.
- **Thunks** in `src/store/thunks/setup-stages/`:
  - `probeSetupStagesThunk`, `runSetupStagesThunk`, `pollSetupStagesJobThunk` (polls `GET /api/launcher/jobs/:jobId`, then re-probes and reloads the handoff after verify);
  - `loadSetupHandoffThunk`, `trySetupHandoffEndpointThunk`.
- **Project open:** `setCurrentProjectThunk` probes the stages, and loads the handoff for dispatcher projects. The detail page does not probe from effects.
- **Setup modal:** the existing Setup button now runs every stage (same `{ jobId }` route). Its step list is grouped under stage headings by `stageId`.

## Consequences

- Each stage can be re-run from the tab without repeating the slow repos stage.
- The modal and the tab show the same job steps; the tab re-probes when a job ends.

## Related

- [024 – Project detail layout](./024-project-detail-layout.md)
- hub-express ADR 040 – Setup stages

# 026 — Activity page and background polling

## Status

Accepted

## Context

The hub was slow at times (30–60s before the main table loaded) with no way to see why. Hub Express now records every operation, its steps and event-loop freezes (Express ADR 037). The web app needs a page to show that, and it must keep working **while** hub Express is frozen. Polling was also too frequent, and a window focus triggered the heaviest call of all (full terminal sync).

## Decision

### Activity page (`/activity`, sidebar "Activity")

- `src/app/activity/page.tsx` → `src/packages/activity/`: hub status banner, summary cards (typical / slowest 5% per kind, last hour or day), freeze timeline (30 min), filters, live feed. Click a row for facts and the step waterfall (red = blocking).
- `AppShell` does not block on init, so the page renders immediately after a refresh.
- Polls `GET /api/activity?since=` every 2s (summary every ~16s) only while mounted and the tab is visible. A poll still waiting is not stacked.

### Two layers

1. **Browser** (`src/utils/activity/client-activity-recorder.ts`, outside Redux): `requestApi` gives every call an op id (`x-hub-op-id`) and a trigger (`x-hub-trigger`), and records send / answer times. In-flight rows tick ("Waiting for hub… 34s") even when Express can't answer. Calls to `/api/activity` are not recorded.
2. **Server**: operations from `/api/activity` in `store/dumps/serverActivity.ts`. `utils/activity/build-feed-rows.ts` joins both by id, so a row shows browser wait vs hub work. The difference is time spent queued behind a freeze.

### Triggers

`requestApi(url, init, { trigger })`. Background polls pass `poll` (terminal list, 3-min runtime probe, system metrics, job polling). `initializeAppThunk` passes `page-load`. Everything else defaults to `user`. Background rows are hidden by default ("Show background checks").

### Clicks timed to visible result

`trackUserAction` / `beginUserAction` + `endUserAction` time a click until the UI shows its result. This covers Start (ends in `pollProjectJobThunk`), Stop, storage start / stop / restart, and Refresh.

### Background polling (ADR 025 updated)

| Poll | Interval |
|---|---|
| Terminal list | 60s (hub actions refresh immediately) |
| Live runtime probe | 3 min (Refresh + hub actions refresh immediately) |
| System metrics | 15s, skipped while the tab is hidden |
| Full terminal sync | page load and Refresh only. **No focus / visibility / online triggers.** |

`TERMINAL_SYNC_STALE_AFTER_MS` is now 90s to match.

## Consequences

- A server that stops outside the hub can show as running for up to 3 min. "Synced Xs ago" and Refresh cover that.
- New API calls from timers must pass `{ trigger: 'poll' }` so they stay out of the default feed.

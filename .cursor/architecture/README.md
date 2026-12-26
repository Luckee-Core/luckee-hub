# Architecture Documentation

Architecture Decision Records (ADRs) for **luckee-hub** (forked from nextjs-template).

## Why ADRs?

ADRs keep implementation consistent by documenting:

- **What** standard we follow
- **Why** we chose it
- **How** to apply it in everyday development

## ADR index (on-disk)

### Shared conventions (001–008, 010, 016–017)

1. [001 – Redux patterns](./001-redux-patterns.md) — Flat layers, manual thunks, **zero selector functions**.
2. [002 – Component composition](./002-component-composition.md) — Thin app routes, `src/packages/`.
3. [003 – Styling rules](./003-styling-rules.md) — Styles object + template literals.
4. [004 – API integration](./004-api-integration.md) — `src/api/` clients, thunks only.
5. [005 – File organization](./005-file-organization.md) — kebab-case, static detail routes.
6. [006 – Constants and utilities](./006-constants-utilities.md) — Generic formatters only (not table-specific).
7. [007 – Starter template layout](./007-starter-template-layout.md) — Minimal shipped store and folder growth path.
8. [008 – Detail page routing](./008-detail-page-routing.md) — `{entity}-detail-page`, no `[id]` routes.
10. [010 – Public content reads from Express](./010-public-blog-express-fetch.md) — Server Component reads + Redux list hydration.
16. [016 – Domain models (`src/model`)](./016-domain-models.md) — persisted entity types; one file per table entity.
17. [017 – Package form inputs](./017-package-form-inputs.md) — `{form}/inputs/{field}`, zero-prop modals, `{collection}/row/`.

### Product ADRs

11. [011 – Dev hub feature](./011-dev-hub-feature.md) — legacy; see 013 for projects routing.
12. [012 – Terminal dock UI](./012-terminal-dock-ui.md) — superseded by 025.
13. [013 – Projects and project detail](./013-projects-and-project-detail.md) — `/projects`, `/project-detail-page`, local DB panel.
18. [018 – System metrics row](./018-system-metrics-row.md) — compact CPU/GPU in the app header on `/projects`.
21. [021 – Storage Express launcher](./021-storage-express-launcher.md) — third repo type, detail-only storage Run, `envRepo` for local DB.
22. [022 – Settings page](./022-settings-page.md) — `/settings` in the sidebar under Projects; Luckee folder card.
23. [023 – App chrome matches my-ops-tracker-web](./023-app-chrome-matches-ops-tracker.md) — white sidebar, header, list table and filter bar styles, blue primary actions.
24. [024 – Project detail layout](./024-project-detail-layout.md) — summary panel, Overview / Environment / Local database tabs, generic env groups.
25. [025 – Terminal sidebar and app init](./025-terminal-sidebar.md) — right sidebar, Running list with Start / Stop all, app-wide sync scheduler.
26. [026 – Activity page](./026-activity-page.md) — Sidebar Activity monitor (browser + hub layers) and slower background polling with no focus-triggered sync.
27. [027 – Setup stages tab](./027-setup-stages-tab.md) — Overview | Setup | Repos: stage cards with Run / Run all, and the "call from your laptop" handoff with an opt-in Try form.
28. [028 – System map page](./028-system-map-page.md) — `/system-map`: fixed-lane SVG of every moving part, saved as PDF by printing.


## How to use

1. Open the ADR most relevant to your feature.
2. Follow the approved patterns in implementation.
3. Add new ADRs here whenever architectural decisions change—and **update this index** when you do.

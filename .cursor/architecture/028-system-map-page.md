# 028 — System map page

## Status

Accepted

## Context

Hub, Code Control, Local Scheduler, two gateways and every project's dispatcher and endpoints were only described across many repos. There was no single picture of what exists and what talks to what.

## Decision

- `/system-map` (sidebar "System Map") → `src/packages/system-map/`, fed by one read-only call, `GET /api/system-map` (Express ADR 042). It loads on open and from **Refresh**; it is not polled.
- **React Flow** (`@xyflow/react`, MIT) draws an interactive canvas in `flow-canvas/`: pan, zoom, drag, select. It replaced the first fixed SVG because the user wants to arrange and annotate the map.
- `build-map-graph.ts` turns the map data plus the saved layout into boxes and lines. The canvas and the PDF both use it, with the same cards (`part-card/`) and line routes (`get-line-geometry.ts`).
- **A project is up to three boxes:** API, dispatcher, storage (`get-project-tiers.ts`). Web is not shown. Box ids are `<tier>:<project>` (`parse-part-id.ts`).
- **Every call goes through a gateway to a dispatcher.** Only a dispatcher touches storage. It passes `/api/storage/*` to storage and every other path to the project's API (`get-answering-tiers.ts`), so an app-to-app call normally ends at an API. Lines are shared by all calls that take them; selecting a box keeps only its own calls, end to end. A project whose API answers incoming calls has a second API box after its dispatcher (`called:<project>`, `get-called-api-ids.ts`), so those calls also read left to right: the API on the left calls out, the one on the right answers. `insert-called-apis.ts` fits these boxes into an already saved arrangement.
- **No line between the gateways.** The app-to-app gateway only asks the main gateway where a dispatcher runs and to start a stopped one. No app data goes that way, so it is a note in the details panel.
- **Calls that break the rules are shown, not hidden.** A direct scheduler job is red. A call to another app through the main gateway is marked in the details panel and the PDF table.
- The default arrangement is APIs → gateways → dispatchers → storage, one row per project (`build-default-positions.ts`). A saved layout without dispatcher boxes is from before this; only its row order is used (`is-old-arrangement.ts`). The first move saves every box on screen, so a status change never shuffles them. A project without a saved place goes below the others.
- **The user can add** labels, groups (dragging one carries what is inside), text on any line, and planned lines. They are saved through `GET`/`PUT /api/system-map/layout` (`store/config/systemMapLayout.ts`), one save at a time. Editing is off if the layout failed to load, so a failed load never overwrites it. A change stays in localStorage until its save is confirmed, and is put back on the next load.
- **Real connections cannot be drawn.** They come from code (`links.json`). A line the user draws is always `planned`, with its own dash and colour.
- React Flow styles are imported in `globals.css` in an `xyflow` layer below `utilities`. Line labels need one inline `style` transform, the only exception to the no-inline-style rule.
- Only the Coordinator, Luckee Hub, Local Scheduler and the two gateways have their own boxes. Code Control is a normal project row.
- The PDF is a separate SVG of the whole map (`print-map/`), hidden on screen, so it is sharp and complete whatever the canvas is zoomed to.
- Line styles: one solid colour per gateway; scheduled jobs, same project and planned are dashed. 
- **Views:** Main (exactly `mainProjectIds`, chosen by the user), All, and the user's **structures**. A structure is a named selection of projects with its own positions, labels and groups; Main and All share one arrangement. Planned lines and line text are shared by every view. Edits on the canvas go through `changeSystemMapViewThunk`, which writes to the view on screen.
- An endpoint list always says where it came from (live, last seen, migrations, unknown). An unknown list is never shown as 0.
- The Coordinator is a dashed "planned" box. Until it exists, its only lines are planned ones.
- **Save as PDF** is `window.print()`. `globals.css` has a named `@page system-map` (landscape), so other pages print as before; the app shell hides its sidebars and header in print.

## Consequences

- Who-calls-whom comes from a file kept by hand in Express (`data/system-map/links.json`). Update it when an app starts or stops calling another.

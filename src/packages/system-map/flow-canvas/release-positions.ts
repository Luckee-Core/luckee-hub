import type { NodeOverlay } from './flow-types';

/** Drops the temporary place of nodes whose place is now saved. */
export const releasePositions = (
  overlays: Record<string, NodeOverlay>,
  ids: string[],
): Record<string, NodeOverlay> => {
  const next = { ...overlays };
  for (const id of ids) {
    const overlay = { ...next[id] };
    delete overlay.position;
    delete overlay.dragging;
    next[id] = overlay;
  }
  return next;
};

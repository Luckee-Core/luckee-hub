import type { NodeChange, XYPosition } from '@xyflow/react';
import type { MapFlowNode, NodeOverlay } from './flow-types';

const updateOverlay = (overlay: NodeOverlay, change: NodeChange<MapFlowNode>): NodeOverlay => {
  switch (change.type) {
    case 'select':
      return { ...overlay, selected: change.selected };
    case 'position':
      return change.position ? { ...overlay, position: change.position, dragging: change.dragging } : overlay;
    case 'dimensions': {
      if (!change.dimensions) return { ...overlay, resizing: change.resizing };
      const next = { ...overlay, measured: change.dimensions, resizing: change.resizing };
      return change.setAttributes ? { ...next, ...change.dimensions } : next;
    }
    default:
      return overlay;
  }
};

/** Folds React Flow's changes into the overlays. `carried` are parts moving along with a dragged group. */
export const applyNodeChanges = (
  overlays: Record<string, NodeOverlay>,
  changes: NodeChange<MapFlowNode>[],
  carried: Record<string, XYPosition>,
): Record<string, NodeOverlay> => {
  const next = { ...overlays };
  for (const change of changes) {
    if ('id' in change) next[change.id] = updateOverlay(next[change.id] ?? {}, change);
  }
  for (const [id, position] of Object.entries(carried)) next[id] = { ...next[id], position };
  return next;
};

import type { XYPosition } from '@xyflow/react';
import type { MapRect } from '../build-map-graph';
import type { MapFlowNode } from './flow-types';

/** Parts, labels and smaller groups whose centre is inside `group`, with where they are now. */
export const findGroupMembers = (group: MapRect, nodes: MapFlowNode[], draggedIds: Set<string>): Record<string, XYPosition> => {
  const members: Record<string, XYPosition> = {};
  for (const node of nodes) {
    if (draggedIds.has(node.id)) continue;
    const width = node.measured?.width ?? node.width ?? 0;
    const height = node.measured?.height ?? node.height ?? 0;
    if (node.type === 'area' && width * height >= group.width * group.height) continue;
    const x = node.position.x + width / 2;
    const y = node.position.y + height / 2;
    const isInside = x >= group.x && x <= group.x + group.width && y >= group.y && y <= group.y + group.height;
    if (isInside) members[node.id] = node.position;
  }
  return members;
};
